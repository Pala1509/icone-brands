-- Video de fondo en el encabezado de la tienda: uno por categoría y uno general ("Todo").
alter table public.categories add column video text;
alter table public.store_settings add column shop_video text;
