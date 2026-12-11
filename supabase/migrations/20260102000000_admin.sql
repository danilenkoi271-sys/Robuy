-- Admin panel: editable prices, bans, and a hashed admin code.
-- Everything here is written by the `admin-orders` edge function (service role); the site only reads rates.

-- 1. Prices (EUR per 1,000 R$). Public read, admin-only write.
create table if not exists public.method_rates (
  method text primary key check (method in ('bt','at','ingame','plus')),
  rate_eur numeric(10,2) not null check (rate_eur > 0),
  updated_at timestamptz not null default now()
);
insert into public.method_rates (method, rate_eur) values
  ('bt', 5.00), ('at', 6.50), ('ingame', 5.00), ('plus', 8.00)
on conflict (method) do nothing;
alter table public.method_rates enable row level security;
drop policy if exists "Anyone reads rates" on public.method_rates;
create policy "Anyone reads rates" on public.method_rates for select using (true);

-- 2. Bans. A user can see their own ban (so the site can tell them); only the admin function writes.
create table if not exists public.bans (
  user_id uuid primary key references auth.users(id) on delete cascade,
  reason text,
  banned_at timestamptz not null default now()
);
alter table public.bans enable row level security;
drop policy if exists "Users read own ban" on public.bans;
create policy "Users read own ban" on public.bans for select using (auth.uid() = user_id);

-- Banned users can no longer create orders.
drop policy if exists "Users create own orders" on public.orders;
create policy "Users create own orders" on public.orders
  for insert with check (
    auth.uid() = user_id and status = 'awaiting_payment'
    and not exists (select 1 from public.bans b where b.user_id = auth.uid())
  );

-- 3. Server-side pricing: the total is always recomputed from method_rates, whatever the browser sends.
create or replace function public.price_order() returns trigger
language plpgsql security definer set search_path = public as $$
declare r numeric;
begin
  select rate_eur into r from public.method_rates where method = new.method;
  if r is null then raise exception 'unknown method'; end if;
  new.total_eur := round(new.amount / 1000.0 * r, 2);
  return new;
end $$;
drop trigger if exists orders_price on public.orders;
create trigger orders_price before insert on public.orders
  for each row execute function public.price_order();

-- 4. Admin settings (hashed access code, lockout state). RLS on with no policies = service role only.
create table if not exists public.admin_settings (
  key text primary key,
  value text not null
);
alter table public.admin_settings enable row level security;
