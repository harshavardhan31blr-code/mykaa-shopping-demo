-- Mykaa v2: columns for Doorstep Verdict and the Refund Clock. Safe to run once on an existing v1 database.
alter table public.returns add column if not exists verdict text check (verdict in ('accepted','declined'));
alter table public.returns add column if not exists verdict_note text;
alter table public.support_tickets add column if not exists kind text not null default 'callback';
alter table public.support_tickets add column if not exists item_id bigint references public.order_items(id);
alter table public.support_tickets add column if not exists opened_at timestamptz not null default now();
alter table public.support_tickets add column if not exists promised_at timestamptz;
alter table public.support_tickets add column if not exists resolved_at timestamptz;
alter table public.support_tickets add column if not exists late_paid int not null default 0;
alter table public.support_tickets add column if not exists stage int not null default 1;
alter table public.support_tickets add column if not exists note text;
alter table public.cart_items add column if not exists archived boolean not null default false;
alter table public.wishlist add column if not exists archived boolean not null default false;
alter table public.orders add column if not exists archived boolean not null default false;
alter table public.returns add column if not exists archived boolean not null default false;
alter table public.support_tickets add column if not exists archived boolean not null default false;
