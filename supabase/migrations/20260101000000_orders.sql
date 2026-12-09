-- Minimal schema used by the Order and Dashboard pages.
-- If your existing Lovable/Supabase project already has an orders table, adapt the
-- column names in src/pages/Order.tsx and src/pages/Dashboard.tsx instead.
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  method text not null check (method in ('bt','at','ingame','plus')),
  roblox_username text not null,
  amount integer not null check (amount > 0),
  total_eur numeric(10,2) not null,
  payment_method text not null check (payment_method in ('cash','crypto','balance','balance_plus')),
  delivery_details text,
  status text not null default 'awaiting_payment'
    check (status in ('awaiting_payment','verifying_payment','processing','completed','cancelled')),
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;

create policy "Users read own orders" on public.orders
  for select using (auth.uid() = user_id);
create policy "Users create own orders" on public.orders
  for insert with check (auth.uid() = user_id and status = 'awaiting_payment');
