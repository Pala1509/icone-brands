-- =====================================================================
-- Icone Brands · cuentas de clientes, compras a proveedores e inventario
-- =====================================================================

-- ---------- perfiles de clientes ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  document text not null default '',
  city text not null default '',
  address text not null default '',
  accepts_marketing boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_updated before update on public.profiles for each row execute function public.set_updated_at();

-- Crea el perfil al registrarse (toma nombre/celular de los metadatos del registro)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone, accepts_marketing)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    coalesce((new.raw_user_meta_data->>'accepts_marketing')::boolean, false)
  )
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
create policy "cliente ve su perfil" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "cliente edita su perfil" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

-- ---------- pedidos ligados a la cuenta ----------
alter table public.orders add column user_id uuid references auth.users(id) on delete set null;
create index orders_user_idx on public.orders (user_id, created_at desc);

create policy "cliente ve sus pedidos" on public.orders for select using (user_id = auth.uid());
create policy "cliente ve items de sus pedidos" on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
create policy "cliente ve eventos de sus pedidos" on public.order_events for select using (
  exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));

-- ---------- costo para calcular margen ----------
alter table public.products add column cost int check (cost is null or cost >= 0);

-- ---------- movimientos de inventario ----------
create table public.inventory_movements (
  id bigint generated always as identity primary key,
  variant_id uuid not null references public.product_variants(id) on delete cascade,
  delta int not null,
  reason text not null check (reason in ('venta','devolucion','compra','ajuste')),
  ref text,
  note text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index inventory_movements_variant_idx on public.inventory_movements (variant_id, created_at desc);
create index inventory_movements_created_idx on public.inventory_movements (created_at desc);

alter table public.inventory_movements enable row level security;
create policy "admin lee movimientos" on public.inventory_movements for select using (public.is_admin());

-- Reemplaza las funciones de stock para que dejen rastro
create or replace function public.commit_order_stock(p_order uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  done boolean;
  ocode text;
begin
  select stock_committed, code into done, ocode from public.orders where id = p_order for update;
  if done is null or done then return; end if;
  insert into public.inventory_movements (variant_id, delta, reason, ref)
    select variant_id, -sum(qty), 'venta', ocode from public.order_items
     where order_id = p_order and variant_id is not null group by variant_id;
  update public.product_variants v
     set stock = greatest(0, v.stock - i.qty)
    from (select variant_id, sum(qty) as qty from public.order_items where order_id = p_order group by variant_id) i
   where v.id = i.variant_id;
  update public.orders set stock_committed = true where id = p_order;
end $$;

create or replace function public.release_order_stock(p_order uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  done boolean;
  ocode text;
begin
  select stock_committed, code into done, ocode from public.orders where id = p_order for update;
  if not coalesce(done, false) then return; end if;
  insert into public.inventory_movements (variant_id, delta, reason, ref)
    select variant_id, sum(qty), 'devolucion', ocode from public.order_items
     where order_id = p_order and variant_id is not null group by variant_id;
  update public.product_variants v
     set stock = v.stock + i.qty
    from (select variant_id, sum(qty) as qty from public.order_items where order_id = p_order group by variant_id) i
   where v.id = i.variant_id;
  update public.orders set stock_committed = false where id = p_order;
end $$;
revoke execute on function public.commit_order_stock(uuid) from public, anon, authenticated;
revoke execute on function public.release_order_stock(uuid) from public, anon, authenticated;

-- Ajuste manual (conteo, daño, regalo…). Solo admin.
create or replace function public.adjust_stock(p_variant uuid, p_new_stock int, p_note text default null) returns void
language plpgsql security definer set search_path = public as $$
declare
  cur int;
begin
  if not public.is_admin() then raise exception 'No autorizado'; end if;
  if p_new_stock < 0 then raise exception 'El stock no puede ser negativo'; end if;
  select stock into cur from public.product_variants where id = p_variant for update;
  if cur is null then raise exception 'Variante no encontrada'; end if;
  if cur = p_new_stock then return; end if;
  update public.product_variants set stock = p_new_stock where id = p_variant;
  insert into public.inventory_movements (variant_id, delta, reason, note, created_by)
  values (p_variant, p_new_stock - cur, 'ajuste', p_note, auth.uid());
end $$;
grant execute on function public.adjust_stock(uuid, int, text) to authenticated;

-- ---------- compras a proveedores ----------
create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact text not null default '',
  phone text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default ('CP-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))),
  supplier_id uuid references public.suppliers(id) on delete set null,
  status text not null default 'borrador' check (status in ('borrador','recibida','anulada')),
  invoice_ref text,
  notes text,
  total_cost int not null default 0,
  ordered_at date not null default current_date,
  received_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.purchase_items (
  id uuid primary key default gen_random_uuid(),
  purchase_id uuid not null references public.purchases(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id) on delete restrict,
  qty int not null check (qty > 0),
  unit_cost int not null default 0 check (unit_cost >= 0)
);
create index purchase_items_purchase_idx on public.purchase_items (purchase_id);

-- Recibir mercancía: suma al stock y deja movimiento. Solo admin, una sola vez.
create or replace function public.receive_purchase(p_purchase uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  st text;
  pcode text;
begin
  if not public.is_admin() then raise exception 'No autorizado'; end if;
  select status, code into st, pcode from public.purchases where id = p_purchase for update;
  if st is null then raise exception 'Compra no encontrada'; end if;
  if st <> 'borrador' then raise exception 'Esta compra ya fue %', st; end if;
  update public.product_variants v
     set stock = v.stock + i.qty
    from (select variant_id, sum(qty) as qty from public.purchase_items where purchase_id = p_purchase group by variant_id) i
   where v.id = i.variant_id;
  insert into public.inventory_movements (variant_id, delta, reason, ref, created_by)
    select variant_id, sum(qty), 'compra', pcode, auth.uid() from public.purchase_items
     where purchase_id = p_purchase group by variant_id;
  update public.purchases
     set status = 'recibida', received_at = now(),
         total_cost = (select coalesce(sum(qty * unit_cost), 0) from public.purchase_items where purchase_id = p_purchase)
   where id = p_purchase;
end $$;
grant execute on function public.receive_purchase(uuid) to authenticated;

alter table public.suppliers enable row level security;
alter table public.purchases enable row level security;
alter table public.purchase_items enable row level security;
create policy "admin proveedores" on public.suppliers for all using (public.is_admin()) with check (public.is_admin());
create policy "admin compras" on public.purchases for all using (public.is_admin()) with check (public.is_admin());
-- los items solo se editan mientras la compra está en borrador
create policy "admin lee items compra" on public.purchase_items for select using (public.is_admin());
create policy "admin edita items compra" on public.purchase_items for all
  using (public.is_admin() and exists (select 1 from public.purchases p where p.id = purchase_id and p.status = 'borrador'))
  with check (public.is_admin() and exists (select 1 from public.purchases p where p.id = purchase_id and p.status = 'borrador'));

-- ---------- vista de clientes para el admin ----------
create or replace view public.admin_customers with (security_invoker = true) as
select p.id, p.full_name, p.phone, p.document, p.city, p.accepts_marketing, p.created_at,
       u.email,
       count(o.id) filter (where o.status not in ('cancelado','pago_fallido','pendiente_pago')) as orders_count,
       coalesce(sum(o.total) filter (where o.status not in ('cancelado','pago_fallido','pendiente_pago')), 0)::int as total_spent,
       max(o.created_at) as last_order_at
  from public.profiles p
  join auth.users u on u.id = p.id
  left join public.orders o on o.user_id = p.id
 group by p.id, u.email;

-- auth.users no es legible por usuarios normales: la vista se consulta con una función de admin
revoke all on public.admin_customers from anon, authenticated;
create or replace function public.list_customers()
returns setof public.admin_customers
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'No autorizado'; end if;
  return query select * from public.admin_customers order by created_at desc;
end $$;
grant execute on function public.list_customers() to authenticated;

-- ---------- administradores desde el panel ----------
create or replace function public.list_admins()
returns table (user_id uuid, email text, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'No autorizado'; end if;
  return query select a.user_id, u.email::text, a.created_at from public.admins a join auth.users u on u.id = a.user_id order by a.created_at;
end $$;
grant execute on function public.list_admins() to authenticated;

-- La persona debe haberse registrado antes en la tienda con ese correo.
create or replace function public.grant_admin(p_email text) returns void
language plpgsql security definer set search_path = public as $$
declare
  uid uuid;
begin
  if not public.is_admin() then raise exception 'No autorizado'; end if;
  select id into uid from auth.users where lower(email) = lower(trim(p_email));
  if uid is null then raise exception 'No hay una cuenta registrada con ese correo'; end if;
  insert into public.admins (user_id) values (uid) on conflict do nothing;
end $$;
grant execute on function public.grant_admin(text) to authenticated;

create or replace function public.revoke_admin(p_user uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'No autorizado'; end if;
  if p_user = auth.uid() then raise exception 'No puedes quitarte el acceso a ti mismo'; end if;
  delete from public.admins where user_id = p_user;
end $$;
grant execute on function public.revoke_admin(uuid) to authenticated;
