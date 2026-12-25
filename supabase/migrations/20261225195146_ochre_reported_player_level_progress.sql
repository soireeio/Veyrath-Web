alter table public.ochre_profiles
  add column if not exists reported_xp integer not null default 0
    check (reported_xp between 0 and 1000000000);
alter table public.ochre_profiles
  add column if not exists reported_level integer
    generated always as ((floor(sqrt(reported_xp::numeric / 250.0)) + 1)::integer) stored;
grant update (display_name, reported_xp) on public.ochre_profiles to authenticated;

create or replace view public.ochre_player_stats with (security_invoker = true) as
select p.user_id,
  count(distinct s.game_id)::integer as games_played,
  coalesce(sum(s.duration_seconds),0)::bigint as total_playtime_seconds,
  count(s.id)::bigint as session_count,
  max(s.started_at) as last_played_at,
  (select count(*)::bigint from public.ochre_user_achievements ua where ua.user_id=p.user_id) as achievements_unlocked,
  p.reported_xp,
  p.reported_level
from public.ochre_profiles p
left join public.ochre_game_sessions s on s.user_id=p.user_id
where p.user_id=(select auth.uid())
group by p.user_id,p.reported_xp,p.reported_level;
