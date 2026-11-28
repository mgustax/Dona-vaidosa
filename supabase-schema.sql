create extension if not exists pgcrypto;

create table if not exists public.orders (
  id text primary key,
  user_id uuid references auth.users(id) on delete set null,
  idempotency_key uuid not null unique,
  customer_email text not null,
  customer jsonb not null,
  address jsonb not null,
  delivery text not null check (delivery in ('standard','express','pickup')),
  items jsonb not null,
  subtotal numeric(12,2) not null check (subtotal >= 0),
  shipping numeric(12,2) not null check (shipping >= 0),
  total numeric(12,2) not null check (total >= 0),
  status text not null default 'pending_payment',
  payment_status text,
  payment_id text unique,
  payment_preference_id text unique,
  payment_checkout_url text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.orders enable row level security;
revoke all on public.orders from anon, authenticated;
grant select on public.orders to authenticated;

create policy "customers can read their own orders"
on public.orders for select to authenticated
using ((select auth.uid()) = user_id);

create index if not exists orders_user_id_created_at_idx on public.orders(user_id, created_at desc);
create index if not exists orders_status_idx on public.orders(status);

create or replace function public.set_updated_at()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at before update on public.orders
for each row execute function public.set_updated_at();
