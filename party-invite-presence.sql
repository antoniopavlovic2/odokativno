-- Pokreni cijelu datoteku u Supabase SQL Editoru.
begin;
set local lock_timeout = '5s';

-- Aplikacija šalje aktivnost pri promjeni stranice i svakih 30 sekundi.
-- Članstvo ostaje spremljeno za povratak u igru i za rezultate.
create or replace function odokativno_private.party_player_activity(p_user_id uuid)
returns text language sql stable security invoker set search_path = ''
as $$
  select coalesce((
    select case
      when pr.last_seen_at is null or pr.last_seen_at <= now() - interval '90 seconds' then 'offline'
      when pr.activity = 'game' then 'game'
      when pr.activity = 'party' and exists (
        select 1
        from public.party_players pp
        join public.parties pa on pa.id = pp.party_id
        where pp.user_id = pr.user_id and pa.status in ('lobby', 'live')
      ) then 'party'
      else 'idle'
    end
    from public.player_presence pr
    where pr.user_id = p_user_id
  ), 'offline');
$$;
revoke all on function odokativno_private.party_player_activity(uuid) from public, anon, authenticated;

-- Isti status za običnu listu prijatelja i za popis u sobi.
create or replace function public.list_friends_with_presence()
returns table (username text, online boolean, activity text, in_party boolean)
language sql stable security definer set search_path = ''
as $$
  select p.username::text, s.state <> 'offline',
         case when s.state = 'offline' then 'idle' else s.state end, s.state = 'party'
  from public.friendships f
  join public.profiles p on p.id =
    case when f.requester_id = auth.uid() then f.addressee_id else f.requester_id end
  cross join lateral odokativno_private.party_player_activity(p.id) as s(state)
  where f.status = 'accepted' and auth.uid() in (f.requester_id, f.addressee_id)
  order by (s.state <> 'offline') desc, p.username;
$$;
revoke all on function public.list_friends_with_presence() from public, anon;
grant execute on function public.list_friends_with_presence() to authenticated;

create or replace function public.party_friends_overview(p_party_id uuid)
returns table (username text, online boolean, activity text, in_party boolean, invite_id uuid, invite_status text)
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
begin
  if v_me is null then raise exception 'Prijava je obavezna.'; end if;
  if not exists (select 1 from public.parties where id = p_party_id and host_id = v_me) then
    raise exception 'Samo domaćin vidi popis za pozivanje.';
  end if;

  return query
    select p.username::text, s.state <> 'offline',
           case when s.state = 'offline' then 'idle' else s.state end,
           s.state = 'party', inv.id, inv.status::text
    from public.friendships f
    join public.profiles p on p.id =
      case when f.requester_id = v_me then f.addressee_id else f.requester_id end
    cross join lateral odokativno_private.party_player_activity(p.id) as s(state)
    left join lateral (
      select i.id, i.status, i.created_at
      from public.party_invites i
      where i.party_id = p_party_id and i.to_user = p.id
        and i.created_at > now() - interval '30 minutes'
      order by (i.status = 'pending' and i.created_at > now() - interval '10 minutes') desc,
               i.created_at desc, i.id desc
      limit 1
    ) inv on inv.status = 'declined'
      or (inv.status = 'pending' and inv.created_at > now() - interval '10 minutes')
      or (inv.status = 'accepted' and s.state = 'party')
    where f.status = 'accepted' and v_me in (f.requester_id, f.addressee_id)
    order by (s.state <> 'offline') desc, p.username;
end;
$$;

create or replace function public.party_invite(p_party_id uuid, p_username text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_other uuid;
  v_party public.parties;
  v_state text;
  v_invite_id uuid;
begin
  if v_me is null then raise exception 'Prijava je obavezna.'; end if;
  select * into v_party from public.parties where id = p_party_id and host_id = v_me for update;
  if not found then raise exception 'Samo domaćin može pozivati.'; end if;
  if v_party.status <> 'lobby' then raise exception 'Igra je već započela.'; end if;

  v_other := public.friend_profile_id(p_username);
  if v_other is null then raise exception 'Igrač ne postoji.'; end if;
  if not exists (
    select 1 from public.friendships f where f.status = 'accepted' and (
      (f.requester_id = v_me and f.addressee_id = v_other) or
      (f.requester_id = v_other and f.addressee_id = v_me)
    )
  ) then raise exception 'Možeš pozvati samo prijatelje.'; end if;

  perform 1 from public.profiles where id = v_other for update;
  v_state := odokativno_private.party_player_activity(v_other);
  if v_state = 'offline' then raise exception 'Igrač je u međuvremenu otišao offline.'; end if;
  if v_state = 'game' then raise exception 'Igrač je trenutno u igri.'; end if;
  if v_state = 'party' then raise exception 'Igrač je već u partyju.'; end if;

  update public.party_invites
  set status = 'cancelled', responded_at = now()
  where party_id = p_party_id and to_user = v_other and status = 'pending'
    and created_at <= now() - interval '10 minutes';

  select i.id into v_invite_id from public.party_invites i
  where i.party_id = p_party_id and i.to_user = v_other and i.status = 'pending'
  order by i.created_at desc limit 1;
  if not found then
    insert into public.party_invites (party_id, from_user, to_user)
    values (p_party_id, v_me, v_other) returning id into v_invite_id;
  end if;
  return jsonb_build_object('status', 'pending', 'id', v_invite_id, 'username', p_username);
end;
$$;

create or replace function public.party_invite_respond(p_invite_id uuid, p_accept boolean)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_room_id uuid;
  v_party public.parties;
  v_state text;
begin
  if v_me is null then raise exception 'Prijava je obavezna.'; end if;

  if p_accept is not true then
    update public.party_invites set status = 'declined', responded_at = now()
    where id = p_invite_id and to_user = v_me and status = 'pending'
      and created_at > now() - interval '10 minutes';
    if not found then raise exception 'Poziv više nije aktivan.'; end if;
    return jsonb_build_object('status', 'declined');
  end if;

  select i.party_id into v_room_id from public.party_invites i
  where i.id = p_invite_id and i.to_user = v_me and i.status = 'pending'
    and i.created_at > now() - interval '10 minutes';
  if not found then raise exception 'Poziv više nije aktivan.'; end if;

  -- Isti redoslijed zaključavanja kao pri slanju poziva i završetku igre.
  select * into v_party from public.parties where id = v_room_id for update;
  if not found or v_party.status <> 'lobby' then raise exception 'Party je već počeo ili je završio.'; end if;
  perform 1 from public.profiles where id = v_me for update;

  v_state := odokativno_private.party_player_activity(v_me);
  if v_state = 'game' then raise exception 'Trenutno si u igri.'; end if;
  if v_state = 'party' and exists (
    select 1 from public.party_players pp join public.parties pa on pa.id = pp.party_id
    where pp.user_id = v_me and pa.id <> v_room_id and pa.status in ('lobby', 'live')
  ) then raise exception 'Već si u drugom partyju.'; end if;

  update public.party_invites set status = 'accepted', responded_at = now()
  where id = p_invite_id and to_user = v_me and status = 'pending'
    and created_at > now() - interval '10 minutes';
  if not found then raise exception 'Poziv više nije aktivan.'; end if;

  insert into public.party_players (party_id, user_id) values (v_room_id, v_me)
  on conflict (party_id, user_id) do nothing;
  perform public.presence_ping(p_activity => 'party');

  update public.party_invites set status = 'cancelled', responded_at = now()
  where party_id = v_room_id and to_user = v_me and status = 'pending' and id <> p_invite_id;
  return jsonb_build_object('status', 'accepted', 'partyId', v_room_id, 'code', v_party.code);
end;
$$;
commit;
