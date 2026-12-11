-- Neobavezno, nakon party-rewards.sql. Zadnji redak s false prikazuje
-- sačuvane nagrade koje nedostaju. Promijeni false u true i ponovno pokreni
-- cijelu datoteku za isplatu svim obuhvaćenim igračima.
create or replace function pg_temp.backfill_party_rewards(p_isplati boolean)
returns table (nacin text, broj_partija bigint, xp bigint, osnovni_ocoinsi bigint)
language plpgsql security invoker set search_path = ''
as $backfill$
declare
  room record;
begin
  nacin := case when p_isplati then 'Isplata' else 'Pregled' end;
  broj_partija := 0;
  xp := 0;
  osnovni_ocoinsi := 0;

  for room in
    with completed as (
      select pa.id, pa.finished_at
      from public.parties pa
      join public.party_rounds r on r.party_id = pa.id
      where pa.status = 'finished'
      group by pa.id
      having count(*) = pa.question_count
         and bool_and(coalesce(r.skipped_seconds, 0) between 0 and 20)
         and pa.finished_at >= pa.started_at + make_interval(
           secs => sum(30 - coalesce(r.skipped_seconds, 0))::double precision
         )
    )
    select pa.id,
           coalesce(sum(pp.xp_awarded) filter (where x.user_id is null), 0) as pending_xp,
           coalesce(sum(pp.coins_awarded) filter (where c.user_id is null), 0) as pending_coins
    from completed pa
    join public.party_players pp on pp.party_id = pa.id
    join auth.users u on u.id = pp.user_id and u.is_anonymous = false
    join public.profiles p on p.id = pp.user_id
    left join public.xp_transactions x on x.user_id = p.id
      and x.source = 'party_game' and x.source_key = pa.id::text
    left join public.coin_transactions c on c.user_id = p.id
      and c.source = 'party_game' and c.source_key = pa.id::text
    where pp.xp_awarded > 0 and pp.coins_awarded > 0
      and (x.user_id is null or c.user_id is null)
    group by pa.id, pa.finished_at
    order by pa.finished_at, pa.id
  loop
    broj_partija := broj_partija + 1;
    xp := xp + room.pending_xp;
    osnovni_ocoinsi := osnovni_ocoinsi + room.pending_coins;
    if p_isplati then
      perform odokativno_private.credit_party_rewards(room.id);
    end if;
  end loop;
  return next;
end;
$backfill$;

select * from pg_temp.backfill_party_rewards(false);
