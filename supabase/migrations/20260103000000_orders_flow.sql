-- Order flow v2: balance, order details, order chat, support tickets.
-- Orders are now created ONLY through public.place_order (price, ban check and balance deduction happen in the database).

-- 1. Balance
alter table public.profiles add column if not exists balance_eur numeric(12,2) not null default 0 check (balance_eur >= 0);

create table if not exists public.balance_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  delta numeric(12,2) not null,
  note text,
  order_id uuid,
  created_at timestamptz not null default now()
);
alter table public.balance_ledger enable row level security;
drop policy if exists "Users read own ledger" on public.balance_ledger;
create policy "Users read own ledger" on public.balance_ledger for select using (auth.uid() = user_id);

-- 2. Order columns
alter table public.orders add column if not exists details jsonb not null default '{}'::jsonb;
alter table public.orders add column if not exists balance_used numeric(12,2) not null default 0;
alter table public.orders add column if not exists amount_due numeric(12,2) not null default 0;
alter table public.orders add column if not exists crypto text check (crypto in ('BTC','SOL','ETH','USDC','USDT'));
alter table public.orders add column if not exists terms_accepted_at timestamptz;
alter table public.orders add column if not exists balance_refunded boolean not null default false;

-- No direct inserts from the browser any more.
drop policy if exists "Users create own orders" on public.orders;

create or replace function public.place_order(
  p_method text, p_amount int, p_username text, p_details jsonb,
  p_payment text, p_crypto text, p_use_balance numeric, p_terms boolean
) returns public.orders
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  rate numeric; total numeric; bal numeric; use_bal numeric; due numeric;
  summary text; o public.orders;
begin
  if uid is null then raise exception 'not signed in'; end if;
  if exists (select 1 from bans where user_id = uid) then raise exception 'account banned'; end if;
  if not coalesce(p_terms, false) then raise exception 'terms must be accepted'; end if;
  if p_amount is null or p_amount < 1 or p_amount > 5000000 then raise exception 'invalid amount'; end if;
  if p_username !~ '^[A-Za-z0-9_]{3,20}$' then raise exception 'invalid roblox username'; end if;

  select rate_eur into rate from method_rates where method = p_method;
  if rate is null then raise exception 'unknown method'; end if;
  total := round(p_amount / 1000.0 * rate, 2);

  insert into profiles (id) values (uid) on conflict (id) do nothing;
  select balance_eur into bal from profiles where id = uid for update;
  use_bal := least(greatest(coalesce(p_use_balance, 0), 0), bal, total);
  due := total - use_bal;

  if due > 0 then
    if p_payment not in ('cash','crypto') then raise exception 'choose cash or crypto'; end if;
    if p_payment = 'crypto' and p_crypto not in ('BTC','SOL','ETH','USDC','USDT') then raise exception 'choose a cryptocurrency'; end if;
  end if;

  -- Keep the free-text details small and flat.
  summary := left(coalesce(p_details::text, ''), 2000);
  insert into orders (user_id, method, roblox_username, amount, total_eur, payment_method, delivery_details,
                      status, details, balance_used, amount_due, crypto, terms_accepted_at)
  values (uid, p_method, p_username, p_amount, total,
          case when due = 0 then 'balance' else p_payment end, summary,
          case when due = 0 then 'processing' else 'awaiting_payment' end,
          coalesce(p_details, '{}'::jsonb), use_bal, due,
          case when due > 0 and p_payment = 'crypto' then p_crypto end, now())
  returning * into o;

  if use_bal > 0 then
    update profiles set balance_eur = balance_eur - use_bal where id = uid;
    insert into balance_ledger (user_id, delta, note, order_id) values (uid, -use_bal, 'Used on order', o.id);
  end if;
  return o;
end $$;
revoke all on function public.place_order(text,int,text,jsonb,text,text,numeric,boolean) from public, anon;
grant execute on function public.place_order(text,int,text,jsonb,text,text,numeric,boolean) to authenticated;

-- Cancelling an order gives the balance back, once.
create or replace function public.refund_on_cancel() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'cancelled' and old.status <> 'cancelled' and new.balance_used > 0 and not new.balance_refunded then
    update profiles set balance_eur = balance_eur + new.balance_used where id = new.user_id;
    insert into balance_ledger (user_id, delta, note, order_id) values (new.user_id, new.balance_used, 'Refund: order cancelled', new.id);
    new.balance_refunded := true;
  end if;
  return new;
end $$;
drop trigger if exists orders_refund on public.orders;
create trigger orders_refund before update on public.orders for each row execute function public.refund_on_cancel();

-- Admin balance adjustment (called by the admin-orders edge function with the service role only).
create or replace function public.admin_adjust_balance(p_user uuid, p_delta numeric, p_note text) returns numeric
language plpgsql security definer set search_path = public as $$
declare nb numeric;
begin
  insert into profiles (id) values (p_user) on conflict (id) do nothing;
  update profiles set balance_eur = balance_eur + p_delta where id = p_user returning balance_eur into nb;
  insert into balance_ledger (user_id, delta, note) values (p_user, p_delta, left(coalesce(nullif(p_note, ''), 'Admin adjustment'), 200));
  return nb;
end $$;
revoke all on function public.admin_adjust_balance(uuid,numeric,text) from public, anon, authenticated;
grant execute on function public.admin_adjust_balance(uuid,numeric,text) to service_role;

-- 3. Order chat
create table if not exists public.order_messages (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  sender text not null check (sender in ('user','admin')),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists order_messages_order on public.order_messages(order_id, created_at);
alter table public.order_messages enable row level security;
drop policy if exists "Read own order chat" on public.order_messages;
create policy "Read own order chat" on public.order_messages for select
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
drop policy if exists "Write own order chat" on public.order_messages;
create policy "Write own order chat" on public.order_messages for insert
  with check (sender = 'user' and exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));

-- 4. Support tickets (general support, separate from order chat)
create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null check (char_length(subject) between 3 and 120),
  category text not null default 'other',
  status text not null default 'open' check (status in ('open','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.tickets enable row level security;
drop policy if exists "Read own tickets" on public.tickets;
create policy "Read own tickets" on public.tickets for select using (auth.uid() = user_id);
drop policy if exists "Open own tickets" on public.tickets;
create policy "Open own tickets" on public.tickets for insert with check (auth.uid() = user_id and status = 'open');

create table if not exists public.ticket_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.tickets(id) on delete cascade,
  sender text not null check (sender in ('user','admin')),
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index if not exists ticket_messages_ticket on public.ticket_messages(ticket_id, created_at);
alter table public.ticket_messages enable row level security;
drop policy if exists "Read own ticket messages" on public.ticket_messages;
create policy "Read own ticket messages" on public.ticket_messages for select
  using (exists (select 1 from public.tickets t where t.id = ticket_id and t.user_id = auth.uid()));
drop policy if exists "Write own ticket messages" on public.ticket_messages;
create policy "Write own ticket messages" on public.ticket_messages for insert
  with check (sender = 'user' and exists (select 1 from public.tickets t where t.id = ticket_id and t.user_id = auth.uid() and t.status = 'open'));
