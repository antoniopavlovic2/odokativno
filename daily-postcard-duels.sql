begin;
create table if not exists odokativno_private.postcard_days (
  player uuid not null references public.profiles(id) on delete cascade,
  day date not null,
  answers jsonb not null,
  primary key (player, day)
);
create table if not exists odokativno_private.daily_duels (
  day date not null,
  a uuid not null references public.profiles(id) on delete cascade,
  b uuid not null references public.profiles(id) on delete cascade,
  sender uuid not null,
  primary key (day,a,b),
  check (a < b and sender in (a,b))
);
revoke all on odokativno_private.postcard_days, odokativno_private.daily_duels from public, anon, authenticated;

-- Samo dovršena dnevna sesija potvrđena na serveru otključava dio razglednice.
create or replace function public.daily_postcard(p_session_id uuid default null, p_friend uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  today date := (now() at time zone 'Europe/Zagreb')::date;
  monday date := date_trunc('week',today::timestamp)::date;
  state jsonb;
  result jsonb;
begin
  if not exists(select 1 from auth.users where id=me and is_anonymous=false) then
    raise exception 'Potreban je trajni račun.' using errcode='42501';
  end if;
  -- Oporavak ako je igrač zatvorio karticu prije prikaza rezultata.
  if p_session_id is null and not exists (
    select 1 from odokativno_private.postcard_days where player=me and day=today
  ) then
    select session_id into p_session_id from public.xp_transactions
    where user_id=me and source='daily_game'
      and created_at >= (today::timestamp at time zone 'Europe/Zagreb')
    order by id desc limit 1;
  end if;
  if p_session_id is not null then
    if not exists(select 1 from public.xp_transactions where user_id=me and source='daily_game' and session_id=p_session_id) then
      raise exception 'Dnevna nagrada još nije evidentirana.';
    end if;
    state := public.play_game(p_action=>'state',p_session_id=>p_session_id);
    if state->>'status' is distinct from 'finished' or (state->>'sessionId')::uuid is distinct from p_session_id
       or jsonb_typeof(state->'answers') is distinct from 'array' then
      raise exception 'Dnevna igra još nije završena.';
    end if;
    insert into odokativno_private.postcard_days values(me,(state->>'challengeDate')::date,state->'answers')
    on conflict do nothing;
  end if;
  if p_friend is not null then
    if not exists(select 1 from public.friendships where status='accepted' and
        (requester_id,addressee_id) in ((me,p_friend),(p_friend,me))) or
       not exists(select 1 from odokativno_private.postcard_days where player=me and day=today) then
      raise exception 'Za izazov dovrši današnji kviz i odaberi prijatelja.';
    end if;
    insert into odokativno_private.daily_duels values(today+1,least(me,p_friend),greatest(me,p_friend),me) on conflict do nothing;
  end if;
  with weeks as (
    select date_trunc('week',day::timestamp)::date as week,count(*) as days
    from odokativno_private.postcard_days where player=me group by 1
  ), matches as (
    select d.day,p.username as opponent,p.id as friend_id,d.sender=me as sent,
      case when x.player is not null and y.player is not null then (
        select jsonb_build_array(count(*) filter(where dx<dy),count(*) filter(where dy<dx))
        from (
          select case when not coalesce((i->>'timedOut')::boolean,false)
             then abs(((i->'range'->>0)::numeric+(i->'range'->>1)::numeric)/2-(i->>'correctAnswer')::numeric) end as ex,
            case when not coalesce((j->>'timedOut')::boolean,false)
             then abs(((j->'range'->>0)::numeric+(j->'range'->>1)::numeric)/2-(j->>'correctAnswer')::numeric) end as ey
          from jsonb_array_elements(x.answers) i join jsonb_array_elements(y.answers) j
          on i->>'questionId'=j->>'questionId'
        ) errors cross join lateral (select coalesce(ex,'Infinity'::numeric) dx,coalesce(ey,'Infinity'::numeric) dy) distance
      ) end as score
    from odokativno_private.daily_duels d
    join public.profiles p on p.id=case when d.a=me then d.b else d.a end
    left join odokativno_private.postcard_days x on x.player=me and x.day=d.day
    left join odokativno_private.postcard_days y on y.player=p.id and y.day=d.day
    where me in (d.a,d.b) and d.day between today-6 and today+1
  )
  select jsonb_build_object('today',today,'week',monday,'days',coalesce((select days from weeks where week=monday),0),
    'collection',coalesce((select jsonb_agg(to_jsonb(w) order by week desc) from weeks w where days>=5),'[]'),
    'matches',coalesce((select jsonb_agg(to_jsonb(m) order by day desc,opponent) from matches m),'[]'),
    'friends',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.username) order by p.username)
      from public.friendships f join public.profiles p on p.id=case when f.requester_id=me then f.addressee_id else f.requester_id end
      where f.status='accepted' and me in(f.requester_id,f.addressee_id)),'[]')) into result;
  return result;
end $$;
revoke all on function public.daily_postcard(uuid,uuid) from public,anon;
grant execute on function public.daily_postcard(uuid,uuid) to authenticated;
commit;
