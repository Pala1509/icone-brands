-- Portada (inicio): foto y textos del banner, foto por categoría y suscriptores al boletín.

alter table public.store_settings
  add column hero_image text,
  add column hero_kicker text not null default 'Nueva colección',
  add column hero_title text not null default 'Hecho diferente.|Hecho para brillar.',
  add column hero_subtitle text not null default 'Ropa y zapatillas premium en textil turco y peruano. Agenda tu entrega y paga seguro.';

alter table public.categories add column image text;

create table public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_at timestamptz not null default now()
);
alter table public.subscribers enable row level security;
-- cualquiera puede suscribirse; solo los admins ven la lista
create policy "suscribirse" on public.subscribers for insert with check (true);
create policy "admin suscriptores" on public.subscribers for select using (public.is_admin());
create policy "admin borrar suscriptores" on public.subscribers for delete using (public.is_admin());
