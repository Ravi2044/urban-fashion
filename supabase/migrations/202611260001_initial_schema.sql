-- Urban Fashion demo. Run this in a NEW Supabase project, not Royal Furniture.
create extension if not exists pgcrypto;

create table if not exists public.owner_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Owner',
  is_owner boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  name text not null check (char_length(name) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  short_description text not null default '' check (char_length(short_description) <= 180),
  description text not null default '',
  price_inr integer not null check (price_inr > 0),
  compare_at_price_inr integer check (compare_at_price_inr is null or compare_at_price_inr >= price_inr),
  primary_image_url text not null default '',
  image_urls text[] not null default '{}',
  image_position text not null default 'center',
  sizes text[] not null default '{}',
  colors text[] not null default '{}',
  fabric text not null default '',
  care text not null default '',
  featured boolean not null default false,
  in_stock boolean not null default true,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_sizes_required check (cardinality(sizes) > 0),
  constraint products_colors_required check (cardinality(colors) > 0)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('UF-' || to_char(now(), 'YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))),
  receipt_token text not null unique check (char_length(receipt_token) between 32 and 100),
  customer_name text not null check (char_length(customer_name) between 2 and 100),
  customer_email text not null check (char_length(customer_email) between 5 and 254),
  customer_phone text not null check (char_length(customer_phone) between 7 and 24),
  address text not null check (char_length(address) between 5 and 250),
  city text not null check (char_length(city) between 2 and 100),
  state text not null check (char_length(state) between 2 and 100),
  postal_code text not null check (postal_code ~ '^[0-9]{6}$'),
  amount_inr integer not null check (amount_inr > 0),
  currency text not null default 'INR' check (currency = 'INR'),
  gateway_order_id text unique,
  gateway_payment_id text unique,
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed')),
  fulfillment_status text not null default 'new' check (fulfillment_status in ('new', 'packed', 'shipped', 'completed', 'cancelled')),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  size text not null,
  color text not null,
  quantity integer not null check (quantity between 1 and 10),
  unit_price_inr integer not null check (unit_price_inr > 0),
  line_total_inr integer not null check (line_total_inr = quantity * unit_price_inr)
);

create table if not exists public.payment_events (
  event_id text primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at() returns trigger language plpgsql
set search_path = public, pg_temp as $$ begin new.updated_at = now(); return new; end; $$;
drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at before update on public.categories for each row execute function public.set_updated_at();
drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products for each row execute function public.set_updated_at();
drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at before update on public.orders for each row execute function public.set_updated_at();

create or replace function public.is_owner() returns boolean language sql stable security definer
set search_path = public, pg_temp as $$
  select exists (select 1 from public.owner_profiles where user_id = auth.uid() and is_owner = true);
$$;
revoke all on function public.is_owner() from public;
grant execute on function public.is_owner() to anon, authenticated;

-- Only the server-side service role may call these commerce functions.
create or replace function public.create_pending_order(p_customer jsonb, p_items jsonb, p_receipt_token text)
returns table(order_id uuid, order_number text, amount_inr integer)
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  line jsonb;
  piece public.products%rowtype;
  p_id uuid;
  p_size text;
  p_color text;
  p_quantity integer;
  total bigint := 0;
  created_id uuid;
  created_number text;
begin
  if jsonb_typeof(p_items) is distinct from 'array' then raise exception 'Invalid cart'; end if;
  if jsonb_array_length(p_items) not between 1 and 20 then raise exception 'Cart must contain between 1 and 20 lines'; end if;
  if char_length(p_receipt_token) not between 32 and 100 then raise exception 'Invalid receipt token'; end if;
  if jsonb_typeof(p_customer) is distinct from 'object' then raise exception 'Invalid customer'; end if;

  -- Price and options always come from locked database rows, never browser values.
  for line in select value from jsonb_array_elements(p_items) loop
    p_id := (line->>'product_id')::uuid;
    p_size := btrim(line->>'size');
    p_color := btrim(line->>'color');
    p_quantity := (line->>'quantity')::integer;
    if p_quantity not between 1 and 10 then raise exception 'Invalid quantity'; end if;
    select * into piece from public.products where id = p_id and is_published and in_stock for share;
    if not found then raise exception 'A product is unavailable'; end if;
    if not (p_size = any(piece.sizes)) or not (p_color = any(piece.colors)) then raise exception 'A size or colour is unavailable'; end if;
    total := total + piece.price_inr::bigint * p_quantity;
    if total > 10000000 then raise exception 'Order total is too large'; end if;
  end loop;

  insert into public.orders as o (
    receipt_token, customer_name, customer_email, customer_phone, address, city, state, postal_code, amount_inr
  ) values (
    p_receipt_token, btrim(p_customer->>'name'), lower(btrim(p_customer->>'email')),
    btrim(p_customer->>'phone'), btrim(p_customer->>'address'), btrim(p_customer->>'city'),
    btrim(p_customer->>'state'), btrim(p_customer->>'postal_code'), total::integer
  ) returning o.id, o.order_number into created_id, created_number;

  for line in select value from jsonb_array_elements(p_items) loop
    p_id := (line->>'product_id')::uuid;
    p_size := btrim(line->>'size'); p_color := btrim(line->>'color'); p_quantity := (line->>'quantity')::integer;
    select * into piece from public.products where id = p_id;
    insert into public.order_items (order_id, product_id, product_name, size, color, quantity, unit_price_inr, line_total_inr)
    values (created_id, p_id, piece.name, p_size, p_color, p_quantity, piece.price_inr, piece.price_inr * p_quantity);
  end loop;
  return query select created_id, created_number, total::integer;
end;
$$;

create or replace function public.confirm_test_payment(
  p_order_id uuid, p_gateway_order_id text, p_payment_id text, p_amount_paise bigint, p_captured boolean
) returns text language plpgsql security definer set search_path = public, pg_temp as $$
declare target public.orders%rowtype;
begin
  select * into target from public.orders where id = p_order_id for update;
  if not found or target.gateway_order_id is distinct from p_gateway_order_id
    or p_amount_paise is distinct from target.amount_inr::bigint * 100 then
    raise exception 'Payment does not match the order';
  end if;
  if target.payment_status = 'paid' then
    if target.gateway_payment_id is distinct from p_payment_id then raise exception 'Order already paid by another payment'; end if;
    return 'paid';
  end if;
  if p_captured then
    update public.orders set payment_status = 'paid', gateway_payment_id = p_payment_id, paid_at = now() where id = p_order_id;
    return 'paid';
  end if;
  return target.payment_status;
end;
$$;

create or replace function public.apply_test_payment_webhook(
  p_event_id text, p_gateway_order_id text, p_payment_id text, p_amount_paise bigint
) returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare target_id uuid;
begin
  select id into target_id from public.orders where gateway_order_id = p_gateway_order_id;
  if not found then raise exception 'Order not found'; end if;
  insert into public.payment_events(event_id, order_id) values (p_event_id, target_id) on conflict do nothing;
  if not found then return; end if;
  perform public.confirm_test_payment(target_id, p_gateway_order_id, p_payment_id, p_amount_paise, true);
end;
$$;

revoke all on function public.create_pending_order(jsonb, jsonb, text) from public, anon, authenticated;
revoke all on function public.confirm_test_payment(uuid, text, text, bigint, boolean) from public, anon, authenticated;
revoke all on function public.apply_test_payment_webhook(text, text, text, bigint) from public, anon, authenticated;
grant execute on function public.create_pending_order(jsonb, jsonb, text) to service_role;
grant execute on function public.confirm_test_payment(uuid, text, text, bigint, boolean) to service_role;
grant execute on function public.apply_test_payment_webhook(text, text, text, bigint) to service_role;

alter table public.owner_profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payment_events enable row level security;

create policy owner_profiles_read_self on public.owner_profiles for select to authenticated using (user_id = auth.uid());
create policy categories_read on public.categories for select to anon, authenticated using (true);
create policy categories_owner_insert on public.categories for insert to authenticated with check (public.is_owner());
create policy categories_owner_update on public.categories for update to authenticated using (public.is_owner()) with check (public.is_owner());
create policy categories_owner_delete on public.categories for delete to authenticated using (public.is_owner());
create policy products_read on public.products for select to anon, authenticated using (is_published or public.is_owner());
create policy products_owner_insert on public.products for insert to authenticated with check (public.is_owner());
create policy products_owner_update on public.products for update to authenticated using (public.is_owner()) with check (public.is_owner());
create policy products_owner_delete on public.products for delete to authenticated using (public.is_owner());
create policy orders_owner_read on public.orders for select to authenticated using (public.is_owner());
create policy orders_owner_fulfillment on public.orders for update to authenticated using (public.is_owner()) with check (public.is_owner());
create policy order_items_owner_read on public.order_items for select to authenticated using (public.is_owner());

revoke all on public.owner_profiles, public.categories, public.products, public.orders, public.order_items, public.payment_events from anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products to anon, authenticated;
grant select on public.owner_profiles, public.orders, public.order_items to authenticated;
grant insert, update, delete on public.categories, public.products to authenticated;
grant update (fulfillment_status) on public.orders to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fashion-product-images', 'fashion-product-images', true, 5000000, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
create policy fashion_images_read on storage.objects for select to public using (bucket_id = 'fashion-product-images');
create policy fashion_images_owner_insert on storage.objects for insert to authenticated with check (bucket_id = 'fashion-product-images' and public.is_owner());
create policy fashion_images_owner_update on storage.objects for update to authenticated using (bucket_id = 'fashion-product-images' and public.is_owner()) with check (bucket_id = 'fashion-product-images' and public.is_owner());
create policy fashion_images_owner_delete on storage.objects for delete to authenticated using (bucket_id = 'fashion-product-images' and public.is_owner());

create index if not exists products_public_idx on public.products(is_published, featured, created_at desc);
create index if not exists products_category_idx on public.products(category_id);
create index if not exists orders_created_idx on public.orders(created_at desc);
create index if not exists order_items_order_idx on public.order_items(order_id);
