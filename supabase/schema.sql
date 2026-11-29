-- Mykaa database schema (Supabase / Postgres). Run first, then functions.sql, bootstrap.sql and seed.sql.

-- Catalogue
create table public.products (
  id int primary key, type text not null, cat text not null, sub text not null, brand text not null, name text not null,
  color text, hex text, mrp int not null, price int not null, disc int not null default 0,
  fees jsonb not null, sizes jsonb not null, all_sizes jsonb not null, size_kind text not null, shades jsonb, bias text,
  rating numeric(2,1) not null, rating_count int not null, keep_rate int not null, return_days int not null,
  delivery_days int not null, cod_available boolean not null, popularity int not null, is_new boolean not null,
  sold_by_brand boolean not null, batch text, mfg date, expiry date, price_history jsonb not null,
  images jsonb not null default '[]'::jsonb, image_credit text
);
create table public.reviews (
  id bigint generated always as identity primary key, product_id int not null references public.products(id),
  reviewer text not null, city text, stars int not null check (stars between 1 and 5), body text not null,
  verified boolean not null, with_photo boolean not null, helpful int not null default 0, days_ago int not null, kept boolean not null,
  height int, body_shape text, usual_size text, size_bought text, size_kept text, fit text,
  skin_depth int, skin_type text, shade_bought text
);
create index on public.reviews(product_id);
create table public.looks (id text primary key, title text not null, handle text not null, vibe text, product_ids int[] not null, sort int not null default 0);
create table public.coupons (code text primary key, description text not null, min_amount int not null, flat int, pct int, cap int, cat text);

-- Shoppers (demo personas from the empathy maps)
create table public.personas (
  key text primary key, name text not null, short text not null, age int, city text, pin text not null, phone text, label text,
  lens text, trusted boolean not null default false, keep_rate int not null default 0, account_months int not null default 0,
  orders_count int not null default 0, prefers_cod boolean not null default false, address jsonb not null,
  profile jsonb, notify jsonb not null default '{"orders":true,"priceDrop":false,"offers":false}', seed jsonb not null default '{}'
);

-- Shopper state
create table public.cart_items (
  id bigint generated always as identity primary key, persona text not null references public.personas(key),
  product_id int not null references public.products(id), size text not null, qty int not null default 1 check (qty between 1 and 10),
  saved_for_later boolean not null default false, created_at timestamptz not null default now(), archived boolean not null default false
);
create index on public.cart_items(persona);
create table public.wishlist (persona text not null references public.personas(key), product_id int not null references public.products(id),
  created_at timestamptz not null default now(), archived boolean not null default false, primary key (persona, product_id));
create table public.orders (
  id text primary key, persona text not null references public.personas(key), created_on date not null default current_date,
  stage int not null default 0 check (stage between 0 and 4), pay text not null, gift_wrap boolean not null default false,
  subtotal int not null, coupon_code text, coupon_value int not null default 0, total int not null,
  guest_name text, guest_phone text, ship_pin text, created_at timestamptz not null default now(), archived boolean not null default false
);
create index on public.orders(persona);
create table public.order_items (id bigint generated always as identity primary key, order_id text not null references public.orders(id) on delete cascade,
  product_id int not null references public.products(id), size text not null, qty int not null, unit_price int not null);
create index on public.order_items(order_id);
create table public.returns (
  id bigint generated always as identity primary key, order_item_id bigint not null unique references public.order_items(id) on delete cascade,
  type text not null check (type in ('refund','exchange')), step int not null default 2 check (step between 1 and 4),
  reason text not null, to_size text, instant boolean not null default false, guarantee boolean not null default false,
  amount int not null, times jsonb not null default '[]', created_at timestamptz not null default now(), archived boolean not null default false
);
create table public.support_tickets (
  id text primary key, order_id text not null references public.orders(id) on delete cascade, persona text not null references public.personas(key),
  agent text not null, status text not null, call_by timestamptz not null, created_at timestamptz not null default now(), archived boolean not null default false
);
create table public.events (id bigint generated always as identity primary key, persona text, kind text not null, detail jsonb, created_at timestamptz not null default now());

-- Row level security: catalogue is read-only to the public; orders, returns and tickets change only through the functions,
-- except cart/wishlist which the demo client edits directly.
alter table public.products enable row level security;
alter table public.reviews enable row level security;
alter table public.looks enable row level security;
alter table public.coupons enable row level security;
alter table public.personas enable row level security;
alter table public.cart_items enable row level security;
alter table public.wishlist enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.returns enable row level security;
alter table public.support_tickets enable row level security;
alter table public.events enable row level security;

create policy "catalogue readable" on public.products for select to anon, authenticated using (true);
create policy "reviews readable" on public.reviews for select to anon, authenticated using (true);
create policy "looks readable" on public.looks for select to anon, authenticated using (true);
create policy "coupons readable" on public.coupons for select to anon, authenticated using (true);
create policy "personas readable" on public.personas for select to anon, authenticated using (true);
create policy "orders readable" on public.orders for select to anon, authenticated using (true);
create policy "order items readable" on public.order_items for select to anon, authenticated using (true);
create policy "returns readable" on public.returns for select to anon, authenticated using (true);
create policy "tickets readable" on public.support_tickets for select to anon, authenticated using (true);
create policy "demo cart read" on public.cart_items for select to anon, authenticated using (true);
create policy "demo cart insert" on public.cart_items for insert to anon, authenticated with check (true);
create policy "demo cart update" on public.cart_items for update to anon, authenticated using (true) with check (true);
create policy "demo cart delete" on public.cart_items for delete to anon, authenticated using (true);
create policy "demo wishlist read" on public.wishlist for select to anon, authenticated using (true);
create policy "demo wishlist insert" on public.wishlist for insert to anon, authenticated with check (true);
create policy "demo wishlist delete" on public.wishlist for delete to anon, authenticated using (true);
create policy "events insert" on public.events for insert to anon, authenticated with check (kind is not null);
