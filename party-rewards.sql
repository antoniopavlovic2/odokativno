-- Pokreni cijelu datoteku u Supabase SQL Editoru za nove Party igre.
begin;
set local lock_timeout = '5s';

create or replace function odokativno_private.credit_party_rewards(p_room uuid)
returns void
language plpgsql security invoker set search_path = ''
as $body$
declare
  player record;
  old_xp bigint;
  old_level bigint;
  new_level bigint;
begin
  -- I izlazak domaćina može označiti sobu kao finished. Priznaj samo
  -- završene runde, uz isto skraćivanje vremena koje koristi party_state.
  if not exists (
    select 1
    from public.parties pa
    where pa.id = p_room and pa.status = 'finished'
      and pa.finished_at >= pa.started_at + make_interval(secs => (
        select sum(30 - coalesce(r.skipped_seconds, 0))::double precision
        from public.party_rounds r
        where r.party_id = pa.id
        having count(*) = pa.question_count
           and bool_and(coalesce(r.skipped_seconds, 0) between 0 and 20)
      ))
  ) then
    return;
  end if;

  for player in
    select pp.user_id, pp.xp_awarded as xp, pp.coins_awarded as coins
    from public.party_players pp
    join auth.users u on u.id = pp.user_id and u.is_anonymous = false
    join public.profiles p on p.id = pp.user_id
    where pp.party_id = p_room and pp.xp_awarded > 0 and pp.coins_awarded > 0
    order by p.id
    for update of p
  loop
    select coalesce(sum(xp_amount), 0) into old_xp
    from public.xp_transactions where user_id = player.user_id;

    -- session_id je rezerviran za game_sessions. UUID Party sobe ide u source_key.
    insert into public.xp_transactions (user_id, source, source_key, xp_amount)
    values (player.user_id, 'party_game', p_room::text, player.xp)
    on conflict (user_id, source, source_key) do nothing;

    if found then
      old_level := (odokativno_private.calculate_player_progress(old_xp)->>'level')::bigint;
      new_level := (odokativno_private.calculate_player_progress(old_xp + player.xp)->>'level')::bigint;

      insert into public.coin_transactions (user_id, source, source_key, amount, description)
      select player.user_id, 'level_up', lvl::text, 25, 'Dosegnut level ' || lvl::text
      from generate_series(old_level + 1, new_level) as levels(lvl)
      on conflict (user_id, source, source_key) do nothing;
    end if;

    insert into public.coin_transactions (user_id, source, source_key, amount, description)
    values (player.user_id, 'party_game', p_room::text, player.coins, 'Party kviz')
    on conflict (user_id, source, source_key) do nothing;
  end loop;
end;
$body$;

revoke all on function odokativno_private.credit_party_rewards(uuid)
from public, anon, authenticated;

-- Dopuni instaliranu funkciju na dva mjesta. Ako se očekivani dio izvornog
-- koda promijenio, prekini cijelu transakciju i sačuvaj postojeću funkciju.
do $patch$
declare
  src text := pg_get_functiondef('public.party_state(uuid)'::regprocedure);
  finish_anchor text := 'if v_phase = ''finished'' then';
  awards_anchor text := 'and pp.xp_awarded is null;';
  credit_call text := 'perform odokativno_private.credit_party_rewards(p_party_id);';
begin
  if position(credit_call in src) = 0 then
    if array_length(string_to_array(src, finish_anchor), 1) <> 2
       or array_length(string_to_array(src, awards_anchor), 1) <> 2
       or position('coins_awarded = 2 * v_party.question_count' in src) = 0
       or position('v_results :=' in src) < position(awards_anchor in src)
       or position('xp_transactions' in src) > 0 then
      raise exception 'Nepoznata verzija party_state. Migracija je prekinuta.';
    end if;

    src := replace(src, finish_anchor, finish_anchor || $lock$
    select * into strict v_party
    from public.parties where id = p_party_id for update;
    $lock$);

    src := replace(src, awards_anchor, $credit$and pp.xp_awarded is null
      and v_party.status = 'live';

    if found then
      perform odokativno_private.credit_party_rewards(p_party_id);
    end if;$credit$);
    execute src;
  end if;
end;
$patch$;

-- Sačuvaj rezultat pri izlasku iz dovršene igre, čak i kad igrač izađe
-- nakon zadnje runde, a prije sljedećeg automatskog osvježavanja sobe.
create or replace function public.party_leave(p_party_id uuid)
returns jsonb language plpgsql security definer set search_path = ''
as $leave$
declare
  v_me uuid := auth.uid();
  v_party public.parties;
begin
  if v_me is null then raise exception 'Prijava je obavezna.'; end if;

  select * into v_party from public.parties where id = p_party_id for update;
  if not found then return jsonb_build_object('status', 'none'); end if;

  if v_party.status = 'finished' then
    return jsonb_build_object('status', 'left');
  end if;

  if v_party.status = 'live' and exists (
    select 1 from public.party_players where party_id = p_party_id and user_id = v_me
  ) then
    if public.party_state(p_party_id)->>'phase' = 'finished' then
      return jsonb_build_object('status', 'left');
    end if;
  end if;

  delete from public.party_players where party_id = p_party_id and user_id = v_me;
  if v_party.host_id = v_me then
    if v_party.status = 'lobby' then
      delete from public.parties where id = p_party_id;
    else
      update public.parties
      set status = 'finished', finished_at = coalesce(finished_at, now())
      where id = p_party_id;
    end if;
  end if;
  return jsonb_build_object('status', 'left');
end;
$leave$;
commit;
