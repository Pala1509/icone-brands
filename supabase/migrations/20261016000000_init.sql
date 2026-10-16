-- =====================================================================
-- Icone Brands · esquema inicial
-- Catálogo, combos, envíos, agenda de entregas, pedidos y panel admin.
-- =====================================================================

-- ---------- utilidades ----------
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------- administradores ----------
create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- catálogo ----------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  kind text not null check (kind in ('shoe','set','hoodie','tee','pants','acc')),
  size_type text not null default 'apparel' check (size_type in ('shoe','apparel','one')),
  sort int not null default 0
);

create table public.subcategories (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  slug text not null,
  name text not null,
  sort int not null default 0,
  unique (category_id, slug)
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  material text,
  category_id uuid not null references public.categories(id),
  subcategory_id uuid references public.subcategories(id) on delete set null,
  gender text not null default 'unisex' check (gender in ('hombre','mujer','unisex')),
  price int not null check (price >= 0),
  compare_at_price int check (compare_at_price is null or compare_at_price >= 0),
  tags text[] not null default '{}',
  best_rank int,
  is_drop boolean not null default false,
  drop_headline text,
  images text[] not null default '{}',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_category_idx on public.products (category_id);
create trigger products_updated before update on public.products for each row execute function public.set_updated_at();

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  color_name text not null,
  color_hex text not null default '#111113',
  size text not null,
  stock int not null default 0 check (stock >= 0),
  sku text unique,
  unique (product_id, color_name, size)
);
create index product_variants_product_idx on public.product_variants (product_id);

create table public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  note text,
  description text,
  cover_image text,
  theme text not null default 'dark' check (theme in ('dark','light','red','steel')),
  is_featured boolean not null default false,
  sort int not null default 0
);

create table public.collection_products (
  collection_id uuid not null references public.collections(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  sort int not null default 0,
  primary key (collection_id, product_id)
);

-- slots: [{ "label": "Zapatillas", "categories": ["zapatillas"] }, ...]
create table public.combo_types (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  discount_pct numeric(5,2) not null check (discount_pct >= 0 and discount_pct <= 90),
  slots jsonb not null,
  active boolean not null default true,
  sort int not null default 0
);

-- ---------- envíos y agenda ----------
create table public.shipping_rates (
  id uuid primary key default gen_random_uuid(),
  city text not null unique,
  department text not null default '',
  price int not null check (price >= 0),
  eta_label text not null default '',
  allows_home_slot boolean not null default false
);

create table public.delivery_slots (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  start_time time not null,
  end_time time not null,
  capacity int not null default 8 check (capacity >= 0),
  active boolean not null default true
);

create table public.store_settings (
  id int primary key default 1 check (id = 1),
  whatsapp text not null default '',
  instagram text not null default '',
  pickup_address text not null default '',
  pickup_hours text not null default '',
  deposit_pct int not null default 50 check (deposit_pct between 10 and 100),
  returns_policy text not null default ''
);
insert into public.store_settings (id) values (1);

-- ---------- pedidos ----------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default ('IB-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))),
  status text not null default 'pendiente_pago' check (status in (
    'pendiente_pago','por_confirmar','pagado','abonado','empacado','despachado','entregado','cancelado','pago_fallido')),
  customer_name text not null,
  customer_phone text not null,
  customer_email text not null,
  customer_document text not null,
  delivery_type text not null check (delivery_type in ('domicilio','nacional','recogida')),
  city text not null,
  address text,
  delivery_date date not null,
  delivery_slot_id uuid references public.delivery_slots(id),
  delivery_slot_label text not null default '',
  subtotal int not null,
  discount int not null default 0,
  shipping int not null default 0,
  total int not null,
  pay_mode text not null check (pay_mode in ('total','abono')),
  payment_method text not null check (payment_method in ('wompi','contraentrega')),
  amount_due_now int not null,
  amount_paid int not null default 0,
  wompi_reference text unique,
  wompi_transaction_id text,
  stock_committed boolean not null default false,
  carrier text,
  tracking_number text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_status_idx on public.orders (status, created_at desc);
create index orders_delivery_idx on public.orders (delivery_date, delivery_slot_id);
create trigger orders_updated before update on public.orders for each row execute function public.set_updated_at();

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  color_name text not null,
  size text not null,
  qty int not null check (qty > 0),
  unit_price int not null check (unit_price >= 0),
  combo_ref text
);
create index order_items_order_idx on public.order_items (order_id);

create table public.order_events (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null,
  created_at timestamptz not null default now()
);
create index order_events_order_idx on public.order_events (order_id, created_at);

create or replace function public.log_order_status() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.order_events (order_id, status) values (new.id, new.status);
  end if;
  return new;
end $$;
create trigger orders_status_log after insert or update of status on public.orders
for each row execute function public.log_order_status();

-- ---------- inventario ----------
-- Descuenta el stock de un pedido una sola vez (pago aprobado o contraentrega confirmada).
create or replace function public.commit_order_stock(p_order uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  done boolean;
begin
  select stock_committed into done from public.orders where id = p_order for update;
  if done is null or done then return; end if;
  update public.product_variants v
     set stock = greatest(0, v.stock - i.qty)
    from (select variant_id, sum(qty) as qty from public.order_items where order_id = p_order group by variant_id) i
   where v.id = i.variant_id;
  update public.orders set stock_committed = true where id = p_order;
end $$;

-- Devuelve el stock si se cancela un pedido que ya lo había descontado.
create or replace function public.release_order_stock(p_order uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  done boolean;
begin
  select stock_committed into done from public.orders where id = p_order for update;
  if not coalesce(done, false) then return; end if;
  update public.product_variants v
     set stock = v.stock + i.qty
    from (select variant_id, sum(qty) as qty from public.order_items where order_id = p_order group by variant_id) i
   where v.id = i.variant_id;
  update public.orders set stock_committed = false where id = p_order;
end $$;

revoke execute on function public.commit_order_stock(uuid) from public, anon, authenticated;
revoke execute on function public.release_order_stock(uuid) from public, anon, authenticated;

-- ---------- cupos de la agenda ----------
-- Los pedidos pendientes de pago reservan cupo 30 minutos.
create or replace function public.slot_availability(p_date date)
returns table (slot_id uuid, remaining int)
language sql stable security definer set search_path = public as $$
  select s.id,
         greatest(0, s.capacity - count(o.id))::int
    from public.delivery_slots s
    left join public.orders o
      on o.delivery_slot_id = s.id
     and o.delivery_date = p_date
     and o.delivery_type <> 'nacional'
     and o.status not in ('cancelado','pago_fallido')
     and (o.status <> 'pendiente_pago' or o.created_at > now() - interval '30 minutes')
   where s.active
   group by s.id, s.capacity;
$$;
grant execute on function public.slot_availability(date) to anon, authenticated;

-- ---------- seguridad (RLS) ----------
alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.subcategories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.collections enable row level security;
alter table public.collection_products enable row level security;
alter table public.combo_types enable row level security;
alter table public.shipping_rates enable row level security;
alter table public.delivery_slots enable row level security;
alter table public.store_settings enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_events enable row level security;

create policy "admin ve su fila" on public.admins for select using (user_id = auth.uid());

-- Lectura pública del catálogo
create policy "leer categorias" on public.categories for select using (true);
create policy "leer subcategorias" on public.subcategories for select using (true);
create policy "leer productos activos" on public.products for select using (active or public.is_admin());
create policy "leer variantes" on public.product_variants for select using (
  exists (select 1 from public.products p where p.id = product_id and (p.active or public.is_admin())));
create policy "leer colecciones" on public.collections for select using (true);
create policy "leer coleccion_productos" on public.collection_products for select using (true);
create policy "leer combos" on public.combo_types for select using (active or public.is_admin());
create policy "leer envios" on public.shipping_rates for select using (true);
create policy "leer franjas" on public.delivery_slots for select using (active or public.is_admin());
create policy "leer ajustes" on public.store_settings for select using (true);

-- Escritura solo admin
create policy "admin categorias" on public.categories for all using (public.is_admin()) with check (public.is_admin());
create policy "admin subcategorias" on public.subcategories for all using (public.is_admin()) with check (public.is_admin());
create policy "admin productos" on public.products for all using (public.is_admin()) with check (public.is_admin());
create policy "admin variantes" on public.product_variants for all using (public.is_admin()) with check (public.is_admin());
create policy "admin colecciones" on public.collections for all using (public.is_admin()) with check (public.is_admin());
create policy "admin coleccion_productos" on public.collection_products for all using (public.is_admin()) with check (public.is_admin());
create policy "admin combos" on public.combo_types for all using (public.is_admin()) with check (public.is_admin());
create policy "admin envios" on public.shipping_rates for all using (public.is_admin()) with check (public.is_admin());
create policy "admin franjas" on public.delivery_slots for all using (public.is_admin()) with check (public.is_admin());
create policy "admin ajustes" on public.store_settings for update using (public.is_admin()) with check (public.is_admin());

-- Pedidos: solo el admin los ve. Se crean y actualizan desde Edge Functions (service role).
create policy "admin lee pedidos" on public.orders for select using (public.is_admin());
create policy "admin lee items" on public.order_items for select using (public.is_admin());
create policy "admin lee eventos" on public.order_events for select using (public.is_admin());

-- ---------- fotos de productos ----------
insert into storage.buckets (id, name, public) values ('products', 'products', true)
on conflict (id) do nothing;

create policy "fotos publicas" on storage.objects for select using (bucket_id = 'products');
create policy "admin sube fotos" on storage.objects for insert with check (bucket_id = 'products' and public.is_admin());
create policy "admin edita fotos" on storage.objects for update using (bucket_id = 'products' and public.is_admin());
create policy "admin borra fotos" on storage.objects for delete using (bucket_id = 'products' and public.is_admin());
