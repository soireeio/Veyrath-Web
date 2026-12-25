-- Ochre Foundry shared player identity and per-game cloud-save foundation.
-- Every player-owned row is protected by RLS and scoped to auth.uid().

create table public.ochre_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  player_id text not null unique default (
    'OCH-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))
  ),
  display_name text,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint ochre_profiles_display_name_length
    check (display_name is null or char_length(btrim(display_name)) between 2 and 24)
);

create table public.ochre_game_catalog (
  game_id text primary key,
  title text not null,
  status text not null default 'in_development'
    check (status in ('in_development', 'available', 'archived')),
  platforms text[] not null default '{}',
  created_at timestamptz not null default pg_catalog.now()
);

create table public.ochre_cloud_saves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  game_id text not null references public.ochre_game_catalog(game_id) on update cascade on delete restrict,
  slot_key text not null default 'main',
  schema_version integer not null default 1 check (schema_version > 0),
  revision bigint not null default 1 check (revision > 0),
  save_data jsonb not null
    check (jsonb_typeof(save_data) = 'object' and octet_length(save_data::text) <= 1048576),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint ochre_cloud_saves_slot_key_format
    check (slot_key ~ '^[a-z0-9_-]{1,48}$'),
  constraint ochre_cloud_saves_user_game_slot_unique
    unique (user_id, game_id, slot_key)
);

alter table public.ochre_profiles enable row level security;
alter table public.ochre_game_catalog enable row level security;
alter table public.ochre_cloud_saves enable row level security;

revoke all on public.ochre_profiles from anon, authenticated;
revoke all on public.ochre_game_catalog from anon, authenticated;
revoke all on public.ochre_cloud_saves from anon, authenticated;

grant select on public.ochre_profiles to authenticated;
grant insert (user_id, display_name) on public.ochre_profiles to authenticated;
grant update (display_name) on public.ochre_profiles to authenticated;

grant select on public.ochre_game_catalog to anon, authenticated;
grant select, insert, update, delete on public.ochre_cloud_saves to authenticated;

create policy "ochre_profiles_select_own"
  on public.ochre_profiles for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "ochre_profiles_insert_own"
  on public.ochre_profiles for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "ochre_profiles_update_own"
  on public.ochre_profiles for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "ochre_game_catalog_read"
  on public.ochre_game_catalog for select to anon, authenticated
  using (true);

create policy "ochre_cloud_saves_select_own"
  on public.ochre_cloud_saves for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "ochre_cloud_saves_insert_own"
  on public.ochre_cloud_saves for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "ochre_cloud_saves_update_own"
  on public.ochre_cloud_saves for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "ochre_cloud_saves_delete_own"
  on public.ochre_cloud_saves for delete to authenticated
  using ((select auth.uid()) = user_id);

create function public.ochre_touch_profile_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

create function public.ochre_touch_cloud_save()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  if tg_op = 'UPDATE' then
    new.revision := old.revision + 1;
  end if;
  return new;
end;
$$;

revoke all on function public.ochre_touch_profile_updated_at() from public, anon, authenticated;
revoke all on function public.ochre_touch_cloud_save() from public, anon, authenticated;

create trigger ochre_profiles_updated_at
  before update on public.ochre_profiles
  for each row execute function public.ochre_touch_profile_updated_at();

create trigger ochre_cloud_saves_revision
  before update on public.ochre_cloud_saves
  for each row execute function public.ochre_touch_cloud_save();

insert into public.ochre_game_catalog (game_id, title, status, platforms)
values ('kokvara-oath', 'Kokvara Oath', 'in_development', array['Windows PC', 'Android']);
