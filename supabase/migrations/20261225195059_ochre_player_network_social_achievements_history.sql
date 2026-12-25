create table if not exists public.ochre_friends (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references auth.users(id) on delete cascade,
  addressee_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ochre_friends_no_self check (requester_id <> addressee_id)
);
create unique index if not exists ochre_friends_pair_uidx on public.ochre_friends (least(requester_id, addressee_id), greatest(requester_id, addressee_id));
create index if not exists ochre_friends_addressee_status_idx on public.ochre_friends(addressee_id,status);
create index if not exists ochre_friends_requester_status_idx on public.ochre_friends(requester_id,status);
alter table public.ochre_friends enable row level security;
create policy ochre_friends_select_participant on public.ochre_friends for select to authenticated using ((select auth.uid()) in (requester_id, addressee_id));
create policy ochre_friends_insert_requester on public.ochre_friends for insert to authenticated with check (requester_id = (select auth.uid()) and status = 'pending');
create policy ochre_friends_update_recipient on public.ochre_friends for update to authenticated using (addressee_id = (select auth.uid()) and status = 'pending') with check (addressee_id = (select auth.uid()) and status in ('accepted','declined'));
create policy ochre_friends_delete_participant on public.ochre_friends for delete to authenticated using ((select auth.uid()) in (requester_id, addressee_id));

create table if not exists public.ochre_achievements (
  game_id text not null references public.ochre_game_catalog(game_id) on delete cascade,
  achievement_key text not null check (achievement_key ~ '^[a-z0-9][a-z0-9._-]{1,63}$'),
  title text not null check (char_length(btrim(title)) between 2 and 80),
  description text not null default '' check (char_length(description) <= 320),
  points integer not null default 0 check (points between 0 and 10000),
  is_secret boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (game_id, achievement_key)
);
alter table public.ochre_achievements enable row level security;
create policy ochre_achievements_read_active on public.ochre_achievements for select to authenticated using (is_active = true);

create table if not exists public.ochre_user_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  game_id text not null,
  achievement_key text not null,
  verification_status text not null default 'client_reported' check (verification_status in ('client_reported','server_verified')),
  unlocked_at timestamptz not null default now(),
  unique(user_id, game_id, achievement_key),
  foreign key (game_id, achievement_key) references public.ochre_achievements(game_id, achievement_key) on delete cascade
);
create index if not exists ochre_user_achievements_user_idx on public.ochre_user_achievements(user_id, unlocked_at desc);
create index if not exists ochre_user_achievements_game_idx on public.ochre_user_achievements(game_id,achievement_key);
alter table public.ochre_user_achievements enable row level security;
create policy ochre_user_achievements_read_own on public.ochre_user_achievements for select to authenticated using (user_id = (select auth.uid()));
create policy ochre_user_achievements_insert_reported on public.ochre_user_achievements for insert to authenticated with check (user_id = (select auth.uid()) and verification_status = 'client_reported');

create table if not exists public.ochre_game_sessions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  game_id text not null references public.ochre_game_catalog(game_id) on delete cascade,
  platform text not null check (platform in ('pc','android')),
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  duration_seconds integer generated always as (case when ended_at is null then 0 else greatest(0, floor(extract(epoch from (ended_at - started_at)))::integer) end) stored,
  source text not null default 'client_reported' check (source = 'client_reported'),
  constraint ochre_game_sessions_end_after_start check (ended_at is null or ended_at >= started_at),
  constraint ochre_game_sessions_max_duration check (ended_at is null or ended_at <= started_at + interval '24 hours')
);
create index if not exists ochre_game_sessions_user_started_idx on public.ochre_game_sessions(user_id, started_at desc);
create index if not exists ochre_game_sessions_game_idx on public.ochre_game_sessions(game_id);
alter table public.ochre_game_sessions enable row level security;
create policy ochre_game_sessions_select_own on public.ochre_game_sessions for select to authenticated using (user_id = (select auth.uid()));
create policy ochre_game_sessions_insert_own on public.ochre_game_sessions for insert to authenticated with check (user_id = (select auth.uid()) and source = 'client_reported');
create policy ochre_game_sessions_update_own on public.ochre_game_sessions for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()) and source = 'client_reported');
create policy ochre_game_sessions_delete_own on public.ochre_game_sessions for delete to authenticated using (user_id = (select auth.uid()));

drop policy if exists ochre_profiles_select_own on public.ochre_profiles;
create policy ochre_profiles_select_authenticated on public.ochre_profiles for select to authenticated using (true);
revoke all on table public.ochre_profiles from anon, authenticated;
grant select on table public.ochre_profiles to authenticated;
grant insert (user_id) on table public.ochre_profiles to authenticated;
grant update (display_name) on table public.ochre_profiles to authenticated;

revoke all on table public.ochre_friends from anon, authenticated;
grant select, delete on table public.ochre_friends to authenticated;
grant insert (requester_id, addressee_id) on table public.ochre_friends to authenticated;
grant update (status) on table public.ochre_friends to authenticated;
revoke all on table public.ochre_achievements from anon, authenticated;
grant select on table public.ochre_achievements to authenticated;
revoke all on table public.ochre_user_achievements from anon, authenticated;
grant select on table public.ochre_user_achievements to authenticated;
grant insert (user_id, game_id, achievement_key) on table public.ochre_user_achievements to authenticated;
revoke all on table public.ochre_game_sessions from anon, authenticated;
grant select, delete on table public.ochre_game_sessions to authenticated;
grant insert (session_id, user_id, game_id, platform) on table public.ochre_game_sessions to authenticated;
grant update (ended_at) on table public.ochre_game_sessions to authenticated;

create or replace function public.ochre_validate_game_session()
returns trigger language plpgsql security invoker set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and old.ended_at is not null and new.ended_at is distinct from old.ended_at then
    raise exception 'A completed game session cannot be edited';
  end if;
  if new.ended_at is not null and new.ended_at > pg_catalog.now() then
    raise exception 'Session end time cannot be in the future';
  end if;
  return new;
end;
$$;
revoke all on function public.ochre_validate_game_session() from public, anon, authenticated;
create trigger ochre_game_sessions_validate before insert or update of ended_at on public.ochre_game_sessions for each row execute function public.ochre_validate_game_session();

create or replace view public.ochre_player_stats with (security_invoker = true) as
select p.user_id,
  count(distinct s.game_id)::integer as games_played,
  coalesce(sum(s.duration_seconds),0)::bigint as total_playtime_seconds,
  count(s.id)::bigint as session_count,
  max(s.started_at) as last_played_at,
  (select count(*)::bigint from public.ochre_user_achievements ua where ua.user_id=p.user_id) as achievements_unlocked
from public.ochre_profiles p
left join public.ochre_game_sessions s on s.user_id=p.user_id
where p.user_id=(select auth.uid())
group by p.user_id;

insert into public.ochre_game_catalog(game_id,title,status,platforms)
values ('kokvara-oath','Kokvara Oath','in_development',array['pc','android'])
on conflict (game_id) do update set title=excluded.title,status=excluded.status,platforms=excluded.platforms;
