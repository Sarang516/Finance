-- Finance app schema. Run in Supabase SQL editor.
-- All tables are user-scoped via RLS keyed to auth.uid().

create extension if not exists "pgcrypto";

create table if not exists accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  bank text not null check (bank in ('icici', 'kotak', 'dbs')),
  nickname text not null,
  currency text not null default 'INR',
  created_at timestamptz not null default now()
);

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  parent_id uuid references categories(id) on delete set null,
  color text,
  is_system boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create table if not exists uploads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid not null references accounts(id) on delete cascade,
  filename text not null,
  uploaded_at timestamptz not null default now(),
  row_count int not null default 0,
  status text not null default 'pending' check (status in ('pending', 'committed', 'failed'))
);

create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid not null references accounts(id) on delete cascade,
  upload_id uuid references uploads(id) on delete set null,
  txn_date date not null,
  amount numeric(14, 2) not null check (amount >= 0),
  direction text not null check (direction in ('debit', 'credit')),
  raw_description text not null,
  merchant text,
  category_id uuid references categories(id) on delete set null,
  notes text,
  dedupe_hash text not null,
  created_at timestamptz not null default now(),
  unique (user_id, dedupe_hash)
);

create index if not exists transactions_user_date_idx
  on transactions (user_id, txn_date desc);
create index if not exists transactions_user_category_idx
  on transactions (user_id, category_id);

create table if not exists rules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  priority int not null default 100,
  match_type text not null check (match_type in ('contains', 'regex')),
  match_value text not null,
  target_category_id uuid not null references categories(id) on delete cascade,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists rules_user_priority_idx on rules (user_id, priority);

create table if not exists budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid not null references categories(id) on delete cascade,
  month date not null,
  amount numeric(14, 2) not null check (amount >= 0),
  unique (user_id, category_id, month)
);

-- RLS
alter table accounts enable row level security;
alter table categories enable row level security;
alter table uploads enable row level security;
alter table transactions enable row level security;
alter table rules enable row level security;
alter table budgets enable row level security;

create policy "own rows: accounts" on accounts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows: categories" on categories
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows: uploads" on uploads
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows: transactions" on transactions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows: rules" on rules
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows: budgets" on budgets
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
