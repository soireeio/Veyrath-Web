-- Ochre Foundry platform-scoped purchase ownership.
-- All purchase writes are reserved for trusted server-side verification.

create table if not exists public.ochre_platform_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  platform text not null check (platform in ('steam', 'google_play')),
  platform_account_id text not null check (char_length(platform_account_id) between 1 and 160),
  linked_at timestamptz not null default now(),
  last_verified_at timestamptz not null default now(),
  constraint ochre_platform_accounts_platform_account_unique unique (platform, platform_account_id)
);

create table if not exists public.ochre_purchase_transactions (
  id uuid primary key default gen_random_uuid(),
  platform text not null check (platform in ('steam', 'google_play')),
  game_id text not null references public.ochre_game_catalog(game_id) on update cascade on delete restrict,
  product_id text not null check (char_length(product_id) between 1 and 160),
  platform_account_id text check (platform_account_id is null or char_length(platform_account_id) between 1 and 160),
  external_transaction_id text not null check (char_length(external_transaction_id) between 1 and 200),
  purchase_token_sha256 text check (purchase_token_sha256 is null or purchase_token_sha256 ~ '^[a-f0-9]{64}$'),
  status text not null default 'pending' check (status in ('pending', 'verified', 'refunded', 'revoked')),
  purchased_at timestamptz,
  verified_at timestamptz,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object' and octet_length(metadata::text) <= 16384),
  created_at timestamptz not null default now(),
  constraint ochre_purchase_transactions_platform_tx_unique unique (platform, external_transaction_id)
);

create unique index if not exists ochre_purchase_transactions_token_unique
  on public.ochre_purchase_transactions (platform, purchase_token_sha256)
  where purchase_token_sha256 is not null;

create index if not exists ochre_purchase_transactions_game_status_idx
  on public.ochre_purchase_transactions (game_id, status, created_at desc);

create table if not exists public.ochre_entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  game_id text not null references public.ochre_game_catalog(game_id) on update cascade on delete restrict,
  platform text not null check (platform in ('steam', 'google_play')),
  platform_account_id text not null check (char_length(platform_account_id) between 1 and 160),
  transaction_id uuid not null references public.ochre_purchase_transactions(id) on delete restrict,
  status text not null default 'active' check (status in ('active', 'revoked')),
  granted_at timestamptz not null default now(),
  expires_at timestamptz,
  constraint ochre_entitlements_transaction_unique unique (transaction_id),
  constraint ochre_entitlements_platform_owner_unique unique (game_id, platform, platform_account_id),
  constraint ochre_entitlements_lifetime_or_future check (expires_at is null or expires_at > granted_at)
);

create index if not exists ochre_entitlements_user_game_idx
  on public.ochre_entitlements (user_id, game_id, status);

alter table public.ochre_platform_accounts enable row level security;
alter table public.ochre_purchase_transactions enable row level security;
alter table public.ochre_entitlements enable row level security;

revoke all on table public.ochre_platform_accounts from anon, authenticated;
revoke all on table public.ochre_purchase_transactions from anon, authenticated;
revoke all on table public.ochre_entitlements from anon, authenticated;

grant select on table public.ochre_platform_accounts to authenticated;
grant select on table public.ochre_entitlements to authenticated;

drop policy if exists "Users can read their linked platform accounts" on public.ochre_platform_accounts;
create policy "Users can read their linked platform accounts"
  on public.ochre_platform_accounts
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Users can read their own entitlements" on public.ochre_entitlements;
create policy "Users can read their own entitlements"
  on public.ochre_entitlements
  for select to authenticated
  using (user_id = (select auth.uid()));

comment on table public.ochre_platform_accounts is
  'Server-verified Steam and Google Play identities optionally linked to an Ochre ID. Clients cannot create or modify links.';
comment on table public.ochre_purchase_transactions is
  'Server-verified store transactions. Raw Google Play purchase tokens are never stored; only a SHA-256 digest may be retained.';
comment on table public.ochre_entitlements is
  'Platform-scoped game ownership. NULL expires_at represents a lifetime entitlement; only trusted server code may write rows.';
