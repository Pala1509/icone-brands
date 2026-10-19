-- Datos de ejemplo (generado por scripts/gen-seed.ts). Precios de EJEMPLO.
begin;
insert into categories (slug, name, kind, size_type, sort, image) values ('zapatillas', 'Zapatillas', 'shoe', 'shoe', 1, '/categorias/zapatillas.webp');
insert into subcategories (category_id, slug, name, sort) select id, 'running', 'Running', 1 from categories where slug = 'zapatillas';
insert into subcategories (category_id, slug, name, sort) select id, 'lifestyle', 'Lifestyle', 2 from categories where slug = 'zapatillas';
insert into subcategories (category_id, slug, name, sort) select id, 'suela-de-capsulas', 'Suela de cápsulas', 3 from categories where slug = 'zapatillas';
insert into subcategories (category_id, slug, name, sort) select id, 'botas', 'Botas', 4 from categories where slug = 'zapatillas';
insert into categories (slug, name, kind, size_type, sort, image) values ('conjuntos', 'Conjuntos', 'set', 'apparel', 2, '/categorias/conjuntos.webp');
insert into subcategories (category_id, slug, name, sort) select id, 'felpa', 'Felpa', 1 from categories where slug = 'conjuntos';
insert into subcategories (category_id, slug, name, sort) select id, 'deportivos', 'Deportivos', 2 from categories where slug = 'conjuntos';
insert into subcategories (category_id, slug, name, sort) select id, 'sudaderas', 'Sudaderas', 3 from categories where slug = 'conjuntos';
insert into subcategories (category_id, slug, name, sort) select id, 'lino', 'Lino', 4 from categories where slug = 'conjuntos';
insert into categories (slug, name, kind, size_type, sort, image) values ('buzos', 'Buzos', 'hoodie', 'apparel', 3, '/categorias/buzos.webp');
insert into subcategories (category_id, slug, name, sort) select id, 'con-capucha', 'Con capucha', 1 from categories where slug = 'buzos';
insert into subcategories (category_id, slug, name, sort) select id, 'con-cremallera', 'Con cremallera', 2 from categories where slug = 'buzos';
insert into subcategories (category_id, slug, name, sort) select id, 'cuello-redondo', 'Cuello redondo', 3 from categories where slug = 'buzos';
insert into subcategories (category_id, slug, name, sort) select id, 'chaquetas', 'Chaquetas', 4 from categories where slug = 'buzos';
insert into categories (slug, name, kind, size_type, sort, image) values ('camisetas', 'Camisetas', 'tee', 'apparel', 4, '/categorias/camisetas.webp');
insert into subcategories (category_id, slug, name, sort) select id, 'oversize', 'Oversize', 1 from categories where slug = 'camisetas';
insert into subcategories (category_id, slug, name, sort) select id, 'basicas-pima', 'Básicas pima', 2 from categories where slug = 'camisetas';
insert into subcategories (category_id, slug, name, sort) select id, 'graficas', 'Gráficas', 3 from categories where slug = 'camisetas';
insert into subcategories (category_id, slug, name, sort) select id, 'polos', 'Polos', 4 from categories where slug = 'camisetas';
insert into categories (slug, name, kind, size_type, sort, image) values ('pantalones', 'Pantalones', 'pants', 'apparel', 5, '/categorias/pantalones.webp');
insert into subcategories (category_id, slug, name, sort) select id, 'joggers', 'Joggers', 1 from categories where slug = 'pantalones';
insert into subcategories (category_id, slug, name, sort) select id, 'cargo', 'Cargo', 2 from categories where slug = 'pantalones';
insert into subcategories (category_id, slug, name, sort) select id, 'jeans', 'Jeans', 3 from categories where slug = 'pantalones';
insert into subcategories (category_id, slug, name, sort) select id, 'pantalonetas', 'Pantalonetas', 4 from categories where slug = 'pantalones';
insert into categories (slug, name, kind, size_type, sort, image) values ('accesorios', 'Accesorios', 'acc', 'one', 6, '/categorias/accesorios.webp');
insert into subcategories (category_id, slug, name, sort) select id, 'gorras', 'Gorras', 1 from categories where slug = 'accesorios';
insert into subcategories (category_id, slug, name, sort) select id, 'medias', 'Medias', 2 from categories where slug = 'accesorios';
insert into subcategories (category_id, slug, name, sort) select id, 'bolsos', 'Bolsos', 3 from categories where slug = 'accesorios';
insert into subcategories (category_id, slug, name, sort) select id, 'rinoneras', 'Riñoneras', 4 from categories where slug = 'accesorios';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'runner-burbuja-plata', 'Runner Burbuja Plata', 'Suela de cápsulas de aire, capellada metalizada y horma cómoda para todo el día.', 'Sintético metalizado, suela de cápsulas', c.id, (select id from subcategories where category_id = c.id and slug = 'suela-de-capsulas'), 'unisex', 289900, null, array['nuevo']::text[], null, true, 'Runner|Burbuja|Plata.'
from categories c where c.slug = 'zapatillas';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Plata', '#C9C9CF', '37', 6, 'IB-P1-037' from products where slug = 'runner-burbuja-plata';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Plata', '#C9C9CF', '38', 7, 'IB-P1-038' from products where slug = 'runner-burbuja-plata';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Plata', '#C9C9CF', '39', 8, 'IB-P1-039' from products where slug = 'runner-burbuja-plata';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Plata', '#C9C9CF', '40', 3, 'IB-P1-040' from products where slug = 'runner-burbuja-plata';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Plata', '#C9C9CF', '41', 4, 'IB-P1-041' from products where slug = 'runner-burbuja-plata';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Plata', '#C9C9CF', '42', 5, 'IB-P1-042' from products where slug = 'runner-burbuja-plata';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Plata', '#C9C9CF', '43', 0, 'IB-P1-043' from products where slug = 'runner-burbuja-plata';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Plata', '#C9C9CF', '44', 7, 'IB-P1-044' from products where slug = 'runner-burbuja-plata';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro/Oro', '#111113', '37', 6, 'IB-P1-137' from products where slug = 'runner-burbuja-plata';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro/Oro', '#111113', '38', 7, 'IB-P1-138' from products where slug = 'runner-burbuja-plata';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro/Oro', '#111113', '39', 8, 'IB-P1-139' from products where slug = 'runner-burbuja-plata';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro/Oro', '#111113', '40', 3, 'IB-P1-140' from products where slug = 'runner-burbuja-plata';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro/Oro', '#111113', '41', 4, 'IB-P1-141' from products where slug = 'runner-burbuja-plata';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro/Oro', '#111113', '42', 0, 'IB-P1-142' from products where slug = 'runner-burbuja-plata';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro/Oro', '#111113', '43', 6, 'IB-P1-143' from products where slug = 'runner-burbuja-plata';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro/Oro', '#111113', '44', 7, 'IB-P1-144' from products where slug = 'runner-burbuja-plata';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'runner-burbuja-negro-oro', 'Runner Burbuja Negro/Oro', 'La misma suela de cápsulas en negro con detalles dorados.', null, c.id, (select id from subcategories where category_id = c.id and slug = 'suela-de-capsulas'), 'unisex', 289900, null, array['top']::text[], null, true, 'Runner|Negro|& Oro.'
from categories c where c.slug = 'zapatillas';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro/Oro', '#111113', '37', 3, 'IB-P2-037' from products where slug = 'runner-burbuja-negro-oro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro/Oro', '#111113', '38', 4, 'IB-P2-038' from products where slug = 'runner-burbuja-negro-oro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro/Oro', '#111113', '39', 5, 'IB-P2-039' from products where slug = 'runner-burbuja-negro-oro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro/Oro', '#111113', '40', 6, 'IB-P2-040' from products where slug = 'runner-burbuja-negro-oro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro/Oro', '#111113', '41', 7, 'IB-P2-041' from products where slug = 'runner-burbuja-negro-oro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro/Oro', '#111113', '42', 0, 'IB-P2-042' from products where slug = 'runner-burbuja-negro-oro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro/Oro', '#111113', '43', 3, 'IB-P2-043' from products where slug = 'runner-burbuja-negro-oro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro/Oro', '#111113', '44', 4, 'IB-P2-044' from products where slug = 'runner-burbuja-negro-oro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F2F2F4', '37', 3, 'IB-P2-137' from products where slug = 'runner-burbuja-negro-oro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F2F2F4', '38', 4, 'IB-P2-138' from products where slug = 'runner-burbuja-negro-oro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F2F2F4', '39', 5, 'IB-P2-139' from products where slug = 'runner-burbuja-negro-oro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F2F2F4', '40', 6, 'IB-P2-140' from products where slug = 'runner-burbuja-negro-oro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F2F2F4', '41', 0, 'IB-P2-141' from products where slug = 'runner-burbuja-negro-oro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F2F2F4', '42', 8, 'IB-P2-142' from products where slug = 'runner-burbuja-negro-oro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F2F2F4', '43', 3, 'IB-P2-143' from products where slug = 'runner-burbuja-negro-oro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F2F2F4', '44', 4, 'IB-P2-144' from products where slug = 'runner-burbuja-negro-oro';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'runner-degrade-azul', 'Runner Degradé Azul', 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]', null, c.id, (select id from subcategories where category_id = c.id and slug = 'running'), 'hombre', 269900, null, '{}', 2, false, null
from categories c where c.slug = 'zapatillas';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Azul', '#3D8BD4', '37', 6, 'IB-P3-037' from products where slug = 'runner-degrade-azul';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Azul', '#3D8BD4', '38', 7, 'IB-P3-038' from products where slug = 'runner-degrade-azul';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Azul', '#3D8BD4', '39', 8, 'IB-P3-039' from products where slug = 'runner-degrade-azul';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Azul', '#3D8BD4', '40', 3, 'IB-P3-040' from products where slug = 'runner-degrade-azul';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Azul', '#3D8BD4', '41', 0, 'IB-P3-041' from products where slug = 'runner-degrade-azul';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Azul', '#3D8BD4', '42', 5, 'IB-P3-042' from products where slug = 'runner-degrade-azul';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Azul', '#3D8BD4', '43', 6, 'IB-P3-043' from products where slug = 'runner-degrade-azul';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Azul', '#3D8BD4', '44', 7, 'IB-P3-044' from products where slug = 'runner-degrade-azul';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#1A1A1D', '37', 6, 'IB-P3-137' from products where slug = 'runner-degrade-azul';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#1A1A1D', '38', 7, 'IB-P3-138' from products where slug = 'runner-degrade-azul';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#1A1A1D', '39', 8, 'IB-P3-139' from products where slug = 'runner-degrade-azul';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#1A1A1D', '40', 0, 'IB-P3-140' from products where slug = 'runner-degrade-azul';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#1A1A1D', '41', 4, 'IB-P3-141' from products where slug = 'runner-degrade-azul';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#1A1A1D', '42', 5, 'IB-P3-142' from products where slug = 'runner-degrade-azul';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#1A1A1D', '43', 6, 'IB-P3-143' from products where slug = 'runner-degrade-azul';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#1A1A1D', '44', 7, 'IB-P3-144' from products where slug = 'runner-degrade-azul';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'runner-capsula-naranja', 'Runner Cápsula Naranja', 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]', null, c.id, (select id from subcategories where category_id = c.id and slug = 'running'), 'unisex', 279900, null, array['nuevo']::text[], null, false, null
from categories c where c.slug = 'zapatillas';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco/Naranja', '#F2F2F4', '37', 3, 'IB-P4-037' from products where slug = 'runner-capsula-naranja';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco/Naranja', '#F2F2F4', '38', 4, 'IB-P4-038' from products where slug = 'runner-capsula-naranja';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco/Naranja', '#F2F2F4', '39', 5, 'IB-P4-039' from products where slug = 'runner-capsula-naranja';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco/Naranja', '#F2F2F4', '40', 0, 'IB-P4-040' from products where slug = 'runner-capsula-naranja';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco/Naranja', '#F2F2F4', '41', 7, 'IB-P4-041' from products where slug = 'runner-capsula-naranja';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco/Naranja', '#F2F2F4', '42', 8, 'IB-P4-042' from products where slug = 'runner-capsula-naranja';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco/Naranja', '#F2F2F4', '43', 3, 'IB-P4-043' from products where slug = 'runner-capsula-naranja';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco/Naranja', '#F2F2F4', '44', 4, 'IB-P4-044' from products where slug = 'runner-capsula-naranja';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'runner-capsula-hielo', 'Runner Cápsula Hielo', 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]', null, c.id, (select id from subcategories where category_id = c.id and slug = 'lifestyle'), 'mujer', 279900, null, '{}', null, false, null
from categories c where c.slug = 'zapatillas';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Hielo', '#9FB6D6', '37', 6, 'IB-P5-037' from products where slug = 'runner-capsula-hielo';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Hielo', '#9FB6D6', '38', 7, 'IB-P5-038' from products where slug = 'runner-capsula-hielo';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Hielo', '#9FB6D6', '39', 0, 'IB-P5-039' from products where slug = 'runner-capsula-hielo';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Hielo', '#9FB6D6', '40', 3, 'IB-P5-040' from products where slug = 'runner-capsula-hielo';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Hielo', '#9FB6D6', '41', 4, 'IB-P5-041' from products where slug = 'runner-capsula-hielo';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Hielo', '#9FB6D6', '42', 5, 'IB-P5-042' from products where slug = 'runner-capsula-hielo';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Hielo', '#9FB6D6', '43', 6, 'IB-P5-043' from products where slug = 'runner-capsula-hielo';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Hielo', '#9FB6D6', '44', 7, 'IB-P5-044' from products where slug = 'runner-capsula-hielo';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'clasica-cuero-blanca', 'Clásica Cuero Blanca', 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]', null, c.id, (select id from subcategories where category_id = c.id and slug = 'lifestyle'), 'unisex', 219900, null, '{}', null, false, null
from categories c where c.slug = 'zapatillas';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F8F8F8', '37', 3, 'IB-P6-037' from products where slug = 'clasica-cuero-blanca';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F8F8F8', '38', 0, 'IB-P6-038' from products where slug = 'clasica-cuero-blanca';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F8F8F8', '39', 5, 'IB-P6-039' from products where slug = 'clasica-cuero-blanca';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F8F8F8', '40', 6, 'IB-P6-040' from products where slug = 'clasica-cuero-blanca';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F8F8F8', '41', 7, 'IB-P6-041' from products where slug = 'clasica-cuero-blanca';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F8F8F8', '42', 8, 'IB-P6-042' from products where slug = 'clasica-cuero-blanca';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F8F8F8', '43', 3, 'IB-P6-043' from products where slug = 'clasica-cuero-blanca';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F8F8F8', '44', 4, 'IB-P6-044' from products where slug = 'clasica-cuero-blanca';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'bota-urbana-negra', 'Bota Urbana Negra', 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]', null, c.id, (select id from subcategories where category_id = c.id and slug = 'botas'), 'hombre', 309900, null, array['ultimos']::text[], null, false, null
from categories c where c.slug = 'zapatillas';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', '37', 0, 'IB-P7-037' from products where slug = 'bota-urbana-negra';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', '38', 7, 'IB-P7-038' from products where slug = 'bota-urbana-negra';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', '39', 8, 'IB-P7-039' from products where slug = 'bota-urbana-negra';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', '40', 3, 'IB-P7-040' from products where slug = 'bota-urbana-negra';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', '41', 4, 'IB-P7-041' from products where slug = 'bota-urbana-negra';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', '42', 5, 'IB-P7-042' from products where slug = 'bota-urbana-negra';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', '43', 6, 'IB-P7-043' from products where slug = 'bota-urbana-negra';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', '44', 0, 'IB-P7-044' from products where slug = 'bota-urbana-negra';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'conjunto-felpa-rojo', 'Conjunto Felpa Rojo', 'Chaqueta con cremallera y jogger a juego en felpa turca de alto gramaje.', 'Felpa turca', c.id, (select id from subcategories where category_id = c.id and slug = 'felpa'), 'unisex', 239900, null, array['top']::text[], 1, true, 'Conjunto|Felpa|Rojo.'
from categories c where c.slug = 'conjuntos';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Rojo', '#B3161E', 'S', 3, 'IB-P8-0S' from products where slug = 'conjunto-felpa-rojo';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Rojo', '#B3161E', 'M', 4, 'IB-P8-0M' from products where slug = 'conjunto-felpa-rojo';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Rojo', '#B3161E', 'L', 5, 'IB-P8-0L' from products where slug = 'conjunto-felpa-rojo';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Rojo', '#B3161E', 'XL', 6, 'IB-P8-0XL' from products where slug = 'conjunto-felpa-rojo';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Rojo', '#B3161E', 'XXL', 7, 'IB-P8-0XXL' from products where slug = 'conjunto-felpa-rojo';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'S', 3, 'IB-P8-1S' from products where slug = 'conjunto-felpa-rojo';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'M', 4, 'IB-P8-1M' from products where slug = 'conjunto-felpa-rojo';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'L', 5, 'IB-P8-1L' from products where slug = 'conjunto-felpa-rojo';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'XL', 6, 'IB-P8-1XL' from products where slug = 'conjunto-felpa-rojo';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'XXL', 7, 'IB-P8-1XXL' from products where slug = 'conjunto-felpa-rojo';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'conjunto-felpa-negro', 'Conjunto Felpa Negro', 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]', null, c.id, (select id from subcategories where category_id = c.id and slug = 'felpa'), 'unisex', 239900, null, '{}', null, false, null
from categories c where c.slug = 'conjuntos';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'S', 6, 'IB-P9-0S' from products where slug = 'conjunto-felpa-negro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'M', 7, 'IB-P9-0M' from products where slug = 'conjunto-felpa-negro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'L', 8, 'IB-P9-0L' from products where slug = 'conjunto-felpa-negro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'XL', 3, 'IB-P9-0XL' from products where slug = 'conjunto-felpa-negro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'XXL', 4, 'IB-P9-0XXL' from products where slug = 'conjunto-felpa-negro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'S', 6, 'IB-P9-1S' from products where slug = 'conjunto-felpa-negro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'M', 7, 'IB-P9-1M' from products where slug = 'conjunto-felpa-negro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'L', 8, 'IB-P9-1L' from products where slug = 'conjunto-felpa-negro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'XL', 3, 'IB-P9-1XL' from products where slug = 'conjunto-felpa-negro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'XXL', 0, 'IB-P9-1XXL' from products where slug = 'conjunto-felpa-negro';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'conjunto-deportivo-gris', 'Conjunto Deportivo Gris', 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]', null, c.id, (select id from subcategories where category_id = c.id and slug = 'deportivos'), 'hombre', 199900, null, '{}', null, false, null
from categories c where c.slug = 'conjuntos';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'S', 3, 'IB-P10-0S' from products where slug = 'conjunto-deportivo-gris';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'M', 4, 'IB-P10-0M' from products where slug = 'conjunto-deportivo-gris';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'L', 5, 'IB-P10-0L' from products where slug = 'conjunto-deportivo-gris';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'XL', 6, 'IB-P10-0XL' from products where slug = 'conjunto-deportivo-gris';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'XXL', 0, 'IB-P10-0XXL' from products where slug = 'conjunto-deportivo-gris';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'sudadera-retro-azul', 'Sudadera Retro Azul', 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]', null, c.id, (select id from subcategories where category_id = c.id and slug = 'sudaderas'), 'mujer', 189900, null, array['nuevo']::text[], null, false, null
from categories c where c.slug = 'conjuntos';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Azul', '#1C2540', 'S', 6, 'IB-P11-0S' from products where slug = 'sudadera-retro-azul';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Azul', '#1C2540', 'M', 7, 'IB-P11-0M' from products where slug = 'sudadera-retro-azul';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Azul', '#1C2540', 'L', 8, 'IB-P11-0L' from products where slug = 'sudadera-retro-azul';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Azul', '#1C2540', 'XL', 0, 'IB-P11-0XL' from products where slug = 'sudadera-retro-azul';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Azul', '#1C2540', 'XXL', 4, 'IB-P11-0XXL' from products where slug = 'sudadera-retro-azul';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'buzo-capucha-oversize', 'Buzo Capucha Oversize', 'French terry de 380 g, capucha doble y caída pesada.', 'French terry 380 g', c.id, (select id from subcategories where category_id = c.id and slug = 'con-capucha'), 'unisex', 169900, null, array['nuevo']::text[], null, true, 'Buzo|Oversize|Negro.'
from categories c where c.slug = 'buzos';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'S', 3, 'IB-P12-0S' from products where slug = 'buzo-capucha-oversize';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'M', 4, 'IB-P12-0M' from products where slug = 'buzo-capucha-oversize';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'L', 0, 'IB-P12-0L' from products where slug = 'buzo-capucha-oversize';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'XL', 6, 'IB-P12-0XL' from products where slug = 'buzo-capucha-oversize';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'XXL', 7, 'IB-P12-0XXL' from products where slug = 'buzo-capucha-oversize';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Hueso', '#EDEDF0', 'S', 3, 'IB-P12-1S' from products where slug = 'buzo-capucha-oversize';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Hueso', '#EDEDF0', 'M', 0, 'IB-P12-1M' from products where slug = 'buzo-capucha-oversize';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Hueso', '#EDEDF0', 'L', 5, 'IB-P12-1L' from products where slug = 'buzo-capucha-oversize';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Hueso', '#EDEDF0', 'XL', 6, 'IB-P12-1XL' from products where slug = 'buzo-capucha-oversize';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Hueso', '#EDEDF0', 'XXL', 7, 'IB-P12-1XXL' from products where slug = 'buzo-capucha-oversize';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'buzo-cremallera-premium', 'Buzo Cremallera Premium', 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]', null, c.id, (select id from subcategories where category_id = c.id and slug = 'con-cremallera'), 'unisex', 179900, null, '{}', 4, false, null
from categories c where c.slug = 'buzos';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'S', 6, 'IB-P13-0S' from products where slug = 'buzo-cremallera-premium';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'M', 0, 'IB-P13-0M' from products where slug = 'buzo-cremallera-premium';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'L', 8, 'IB-P13-0L' from products where slug = 'buzo-cremallera-premium';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'XL', 3, 'IB-P13-0XL' from products where slug = 'buzo-cremallera-premium';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'XXL', 4, 'IB-P13-0XXL' from products where slug = 'buzo-cremallera-premium';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Azul noche', '#1C2540', 'S', 0, 'IB-P13-1S' from products where slug = 'buzo-cremallera-premium';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Azul noche', '#1C2540', 'M', 7, 'IB-P13-1M' from products where slug = 'buzo-cremallera-premium';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Azul noche', '#1C2540', 'L', 8, 'IB-P13-1L' from products where slug = 'buzo-cremallera-premium';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Azul noche', '#1C2540', 'XL', 3, 'IB-P13-1XL' from products where slug = 'buzo-cremallera-premium';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Azul noche', '#1C2540', 'XXL', 4, 'IB-P13-1XXL' from products where slug = 'buzo-cremallera-premium';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'buzo-cuello-redondo', 'Buzo Cuello Redondo', 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]', null, c.id, (select id from subcategories where category_id = c.id and slug = 'cuello-redondo'), 'mujer', 149900, null, '{}', null, false, null
from categories c where c.slug = 'buzos';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'S', 0, 'IB-P14-0S' from products where slug = 'buzo-cuello-redondo';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'M', 4, 'IB-P14-0M' from products where slug = 'buzo-cuello-redondo';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'L', 5, 'IB-P14-0L' from products where slug = 'buzo-cuello-redondo';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'XL', 6, 'IB-P14-0XL' from products where slug = 'buzo-cuello-redondo';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'XXL', 7, 'IB-P14-0XXL' from products where slug = 'buzo-cuello-redondo';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'chaqueta-bomber', 'Chaqueta Bomber', 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]', null, c.id, (select id from subcategories where category_id = c.id and slug = 'chaquetas'), 'hombre', 229900, null, array['top']::text[], null, false, null
from categories c where c.slug = 'buzos';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'S', 6, 'IB-P15-0S' from products where slug = 'chaqueta-bomber';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'M', 7, 'IB-P15-0M' from products where slug = 'chaqueta-bomber';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'L', 8, 'IB-P15-0L' from products where slug = 'chaqueta-bomber';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'XL', 3, 'IB-P15-0XL' from products where slug = 'chaqueta-bomber';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'XXL', 4, 'IB-P15-0XXL' from products where slug = 'chaqueta-bomber';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'camiseta-grafica-negra', 'Camiseta Gráfica Negra', 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]', null, c.id, (select id from subcategories where category_id = c.id and slug = 'graficas'), 'unisex', 89900, null, array['top']::text[], 3, false, null
from categories c where c.slug = 'camisetas';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'S', 3, 'IB-P16-0S' from products where slug = 'camiseta-grafica-negra';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'M', 4, 'IB-P16-0M' from products where slug = 'camiseta-grafica-negra';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'L', 5, 'IB-P16-0L' from products where slug = 'camiseta-grafica-negra';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'XL', 6, 'IB-P16-0XL' from products where slug = 'camiseta-grafica-negra';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'XXL', 7, 'IB-P16-0XXL' from products where slug = 'camiseta-grafica-negra';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'camiseta-pima-basica', 'Camiseta Pima Básica', 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]', 'Algodón pima peruano', c.id, (select id from subcategories where category_id = c.id and slug = 'basicas-pima'), 'unisex', 69900, null, '{}', null, false, null
from categories c where c.slug = 'camisetas';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F2F2F4', 'S', 6, 'IB-P17-0S' from products where slug = 'camiseta-pima-basica';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F2F2F4', 'M', 7, 'IB-P17-0M' from products where slug = 'camiseta-pima-basica';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F2F2F4', 'L', 8, 'IB-P17-0L' from products where slug = 'camiseta-pima-basica';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F2F2F4', 'XL', 3, 'IB-P17-0XL' from products where slug = 'camiseta-pima-basica';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F2F2F4', 'XXL', 0, 'IB-P17-0XXL' from products where slug = 'camiseta-pima-basica';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'S', 6, 'IB-P17-1S' from products where slug = 'camiseta-pima-basica';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'M', 7, 'IB-P17-1M' from products where slug = 'camiseta-pima-basica';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'L', 8, 'IB-P17-1L' from products where slug = 'camiseta-pima-basica';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'XL', 0, 'IB-P17-1XL' from products where slug = 'camiseta-pima-basica';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'XXL', 4, 'IB-P17-1XXL' from products where slug = 'camiseta-pima-basica';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'S', 6, 'IB-P17-2S' from products where slug = 'camiseta-pima-basica';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'M', 7, 'IB-P17-2M' from products where slug = 'camiseta-pima-basica';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'L', 0, 'IB-P17-2L' from products where slug = 'camiseta-pima-basica';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'XL', 3, 'IB-P17-2XL' from products where slug = 'camiseta-pima-basica';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'XXL', 4, 'IB-P17-2XXL' from products where slug = 'camiseta-pima-basica';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'camiseta-oversize-240-g', 'Camiseta Oversize 240 g', 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]', 'Tejido turco 240 g', c.id, (select id from subcategories where category_id = c.id and slug = 'oversize'), 'unisex', 79900, null, '{}', null, false, null
from categories c where c.slug = 'camisetas';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'S', 3, 'IB-P18-0S' from products where slug = 'camiseta-oversize-240-g';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'M', 4, 'IB-P18-0M' from products where slug = 'camiseta-oversize-240-g';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'L', 5, 'IB-P18-0L' from products where slug = 'camiseta-oversize-240-g';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'XL', 0, 'IB-P18-0XL' from products where slug = 'camiseta-oversize-240-g';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'XXL', 7, 'IB-P18-0XXL' from products where slug = 'camiseta-oversize-240-g';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Plata', '#C9C9CF', 'S', 3, 'IB-P18-1S' from products where slug = 'camiseta-oversize-240-g';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Plata', '#C9C9CF', 'M', 4, 'IB-P18-1M' from products where slug = 'camiseta-oversize-240-g';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Plata', '#C9C9CF', 'L', 0, 'IB-P18-1L' from products where slug = 'camiseta-oversize-240-g';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Plata', '#C9C9CF', 'XL', 6, 'IB-P18-1XL' from products where slug = 'camiseta-oversize-240-g';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Plata', '#C9C9CF', 'XXL', 7, 'IB-P18-1XXL' from products where slug = 'camiseta-oversize-240-g';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'polo-pique-clasico', 'Polo Piqué Clásico', 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]', 'Piqué de algodón pima', c.id, (select id from subcategories where category_id = c.id and slug = 'polos'), 'hombre', 99900, null, '{}', null, false, null
from categories c where c.slug = 'camisetas';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'S', 6, 'IB-P19-0S' from products where slug = 'polo-pique-clasico';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'M', 7, 'IB-P19-0M' from products where slug = 'polo-pique-clasico';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'L', 0, 'IB-P19-0L' from products where slug = 'polo-pique-clasico';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'XL', 3, 'IB-P19-0XL' from products where slug = 'polo-pique-clasico';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'XXL', 4, 'IB-P19-0XXL' from products where slug = 'polo-pique-clasico';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F2F2F4', 'S', 6, 'IB-P19-1S' from products where slug = 'polo-pique-clasico';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F2F2F4', 'M', 0, 'IB-P19-1M' from products where slug = 'polo-pique-clasico';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F2F2F4', 'L', 8, 'IB-P19-1L' from products where slug = 'polo-pique-clasico';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F2F2F4', 'XL', 3, 'IB-P19-1XL' from products where slug = 'polo-pique-clasico';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F2F2F4', 'XXL', 4, 'IB-P19-1XXL' from products where slug = 'polo-pique-clasico';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'jogger-felpa-negro', 'Jogger Felpa Negro', 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]', null, c.id, (select id from subcategories where category_id = c.id and slug = 'joggers'), 'unisex', 119900, null, '{}', null, false, null
from categories c where c.slug = 'pantalones';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'S', 3, 'IB-P20-0S' from products where slug = 'jogger-felpa-negro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'M', 0, 'IB-P20-0M' from products where slug = 'jogger-felpa-negro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'L', 5, 'IB-P20-0L' from products where slug = 'jogger-felpa-negro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'XL', 6, 'IB-P20-0XL' from products where slug = 'jogger-felpa-negro';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'XXL', 7, 'IB-P20-0XXL' from products where slug = 'jogger-felpa-negro';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'cargo-premium-arena', 'Cargo Premium Arena', 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]', null, c.id, (select id from subcategories where category_id = c.id and slug = 'cargo'), 'hombre', 139900, null, array['nuevo']::text[], null, false, null
from categories c where c.slug = 'pantalones';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Arena', '#C8B89A', 'S', 0, 'IB-P21-0S' from products where slug = 'cargo-premium-arena';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Arena', '#C8B89A', 'M', 7, 'IB-P21-0M' from products where slug = 'cargo-premium-arena';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Arena', '#C8B89A', 'L', 8, 'IB-P21-0L' from products where slug = 'cargo-premium-arena';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Arena', '#C8B89A', 'XL', 3, 'IB-P21-0XL' from products where slug = 'cargo-premium-arena';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Arena', '#C8B89A', 'XXL', 4, 'IB-P21-0XXL' from products where slug = 'cargo-premium-arena';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'jean-recto-lavado', 'Jean Recto Lavado', 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]', null, c.id, (select id from subcategories where category_id = c.id and slug = 'jeans'), 'mujer', 149900, null, '{}', null, false, null
from categories c where c.slug = 'pantalones';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Azul', '#4A6A8E', 'S', 3, 'IB-P22-0S' from products where slug = 'jean-recto-lavado';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Azul', '#4A6A8E', 'M', 4, 'IB-P22-0M' from products where slug = 'jean-recto-lavado';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Azul', '#4A6A8E', 'L', 5, 'IB-P22-0L' from products where slug = 'jean-recto-lavado';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Azul', '#4A6A8E', 'XL', 6, 'IB-P22-0XL' from products where slug = 'jean-recto-lavado';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Azul', '#4A6A8E', 'XXL', 7, 'IB-P22-0XXL' from products where slug = 'jean-recto-lavado';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'pantaloneta-felpa', 'Pantaloneta Felpa', 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]', null, c.id, (select id from subcategories where category_id = c.id and slug = 'pantalonetas'), 'unisex', 79900, null, '{}', null, false, null
from categories c where c.slug = 'pantalones';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'S', 6, 'IB-P23-0S' from products where slug = 'pantaloneta-felpa';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'M', 7, 'IB-P23-0M' from products where slug = 'pantaloneta-felpa';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'L', 8, 'IB-P23-0L' from products where slug = 'pantaloneta-felpa';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'XL', 3, 'IB-P23-0XL' from products where slug = 'pantaloneta-felpa';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'XXL', 4, 'IB-P23-0XXL' from products where slug = 'pantaloneta-felpa';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'S', 6, 'IB-P23-1S' from products where slug = 'pantaloneta-felpa';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'M', 7, 'IB-P23-1M' from products where slug = 'pantaloneta-felpa';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'L', 8, 'IB-P23-1L' from products where slug = 'pantaloneta-felpa';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'XL', 3, 'IB-P23-1XL' from products where slug = 'pantaloneta-felpa';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Gris', '#8A8A92', 'XXL', 0, 'IB-P23-1XXL' from products where slug = 'pantaloneta-felpa';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'gorra-bordada-negra', 'Gorra Bordada Negra', 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]', null, c.id, (select id from subcategories where category_id = c.id and slug = 'gorras'), 'unisex', 59900, null, '{}', null, false, null
from categories c where c.slug = 'accesorios';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'Única', 3, 'IB-P24-0Única' from products where slug = 'gorra-bordada-negra';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'pack-medias-x3', 'Pack Medias x3', 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]', null, c.id, (select id from subcategories where category_id = c.id and slug = 'medias'), 'unisex', 39900, null, array['top']::text[], null, false, null
from categories c where c.slug = 'accesorios';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Blanco', '#F2F2F4', 'Única', 6, 'IB-P25-0Única' from products where slug = 'pack-medias-x3';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'bolso-cruzado', 'Bolso Cruzado', 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]', null, c.id, (select id from subcategories where category_id = c.id and slug = 'bolsos'), 'unisex', 89900, null, '{}', null, false, null
from categories c where c.slug = 'accesorios';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'Única', 3, 'IB-P26-0Única' from products where slug = 'bolso-cruzado';
insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select 'rinonera-tecnica', 'Riñonera Técnica', 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]', null, c.id, (select id from subcategories where category_id = c.id and slug = 'rinoneras'), 'unisex', 69900, null, '{}', null, false, null
from categories c where c.slug = 'accesorios';
insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, 'Negro', '#111113', 'Única', 6, 'IB-P27-0Única' from products where slug = 'rinonera-tecnica';
insert into collections (slug, name, note, description, theme, is_featured, sort) values ('chrome-series', 'Chrome Series', 'último drop', 'Plateados, metalizados y suelas de cápsulas.', 'steel', true, 1);
insert into collection_products (collection_id, product_id, sort) select c.id, p.id, 0 from collections c, products p where c.slug = 'chrome-series' and p.slug = 'runner-burbuja-plata';
insert into collection_products (collection_id, product_id, sort) select c.id, p.id, 1 from collections c, products p where c.slug = 'chrome-series' and p.slug = 'runner-burbuja-negro-oro';
insert into collection_products (collection_id, product_id, sort) select c.id, p.id, 2 from collections c, products p where c.slug = 'chrome-series' and p.slug = 'runner-capsula-hielo';
insert into collection_products (collection_id, product_id, sort) select c.id, p.id, 3 from collections c, products p where c.slug = 'chrome-series' and p.slug = 'camiseta-oversize-240-g';
insert into collection_products (collection_id, product_id, sort) select c.id, p.id, 4 from collections c, products p where c.slug = 'chrome-series' and p.slug = 'buzo-capucha-oversize';
insert into collections (slug, name, note, description, theme, is_featured, sort) values ('black-edition', 'Black Edition', 'todo en negro', 'Básicos oscuros que combinan con todo.', 'dark', false, 2);
insert into collection_products (collection_id, product_id, sort) select c.id, p.id, 0 from collections c, products p where c.slug = 'black-edition' and p.slug = 'conjunto-felpa-negro';
insert into collection_products (collection_id, product_id, sort) select c.id, p.id, 1 from collections c, products p where c.slug = 'black-edition' and p.slug = 'buzo-cremallera-premium';
insert into collection_products (collection_id, product_id, sort) select c.id, p.id, 2 from collections c, products p where c.slug = 'black-edition' and p.slug = 'camiseta-grafica-negra';
insert into collection_products (collection_id, product_id, sort) select c.id, p.id, 3 from collections c, products p where c.slug = 'black-edition' and p.slug = 'jogger-felpa-negro';
insert into collection_products (collection_id, product_id, sort) select c.id, p.id, 4 from collections c, products p where c.slug = 'black-edition' and p.slug = 'bota-urbana-negra';
insert into collection_products (collection_id, product_id, sort) select c.id, p.id, 5 from collections c, products p where c.slug = 'black-edition' and p.slug = 'gorra-bordada-negra';
insert into collections (slug, name, note, description, theme, is_featured, sort) values ('pima-essentials', 'Pima Essentials', 'suave de verdad', 'Camisetas y polos en algodón pima peruano.', 'light', false, 3);
insert into collection_products (collection_id, product_id, sort) select c.id, p.id, 0 from collections c, products p where c.slug = 'pima-essentials' and p.slug = 'camiseta-pima-basica';
insert into collection_products (collection_id, product_id, sort) select c.id, p.id, 1 from collections c, products p where c.slug = 'pima-essentials' and p.slug = 'polo-pique-clasico';
insert into collections (slug, name, note, description, theme, is_featured, sort) values ('felpa-season', 'Felpa Season', 'para el frío', 'Conjuntos y buzos en felpa turca de alto gramaje.', 'red', false, 4);
insert into collection_products (collection_id, product_id, sort) select c.id, p.id, 0 from collections c, products p where c.slug = 'felpa-season' and p.slug = 'conjunto-felpa-rojo';
insert into collection_products (collection_id, product_id, sort) select c.id, p.id, 1 from collections c, products p where c.slug = 'felpa-season' and p.slug = 'conjunto-felpa-negro';
insert into collection_products (collection_id, product_id, sort) select c.id, p.id, 2 from collections c, products p where c.slug = 'felpa-season' and p.slug = 'buzo-capucha-oversize';
insert into collection_products (collection_id, product_id, sort) select c.id, p.id, 3 from collections c, products p where c.slug = 'felpa-season' and p.slug = 'pantaloneta-felpa';
insert into collections (slug, name, note, description, theme, is_featured, sort) values ('street-turco', 'Street Turco', 'oversize', 'Siluetas amplias, cargos y gráficos en la espalda.', 'dark', false, 5);
insert into collection_products (collection_id, product_id, sort) select c.id, p.id, 0 from collections c, products p where c.slug = 'street-turco' and p.slug = 'camiseta-oversize-240-g';
insert into collection_products (collection_id, product_id, sort) select c.id, p.id, 1 from collections c, products p where c.slug = 'street-turco' and p.slug = 'cargo-premium-arena';
insert into collection_products (collection_id, product_id, sort) select c.id, p.id, 2 from collections c, products p where c.slug = 'street-turco' and p.slug = 'chaqueta-bomber';
insert into collection_products (collection_id, product_id, sort) select c.id, p.id, 3 from collections c, products p where c.slug = 'street-turco' and p.slug = 'camiseta-grafica-negra';
insert into combo_types (slug, name, description, discount_pct, slots, sort) values ('outfit-completo', 'Outfit completo', 'Arriba + abajo + zapatillas', 15, '[{"label":"Arriba · camiseta o buzo","categories":["camisetas","buzos"]},{"label":"Abajo · pantalón","categories":["pantalones"]},{"label":"Zapatillas","categories":["zapatillas"]}]'::jsonb, 1);
insert into combo_types (slug, name, description, discount_pct, slots, sort) values ('conjunto-tenis', 'Conjunto + tenis', 'Un conjunto y unas zapatillas', 10, '[{"label":"Conjunto","categories":["conjuntos"]},{"label":"Zapatillas","categories":["zapatillas"]}]'::jsonb, 2);
insert into combo_types (slug, name, description, discount_pct, slots, sort) values ('pack-camisetas', 'Pack x3 camisetas', 'Tres camisetas a tu gusto', 12, '[{"label":"Camiseta 1","categories":["camisetas"]},{"label":"Camiseta 2","categories":["camisetas"]},{"label":"Camiseta 3","categories":["camisetas"]}]'::jsonb, 3);
insert into combo_types (slug, name, description, discount_pct, slots, sort) values ('buzo-jogger', 'Buzo + jogger', 'El combo de calle', 8, '[{"label":"Buzo","categories":["buzos"]},{"label":"Pantalón","categories":["pantalones"]}]'::jsonb, 4);
insert into shipping_rates (city, department, price, eta_label, allows_home_slot) values ('Medellín', 'Antioquia', 10000, 'El día que agendes', true);
insert into shipping_rates (city, department, price, eta_label, allows_home_slot) values ('Envigado', 'Antioquia', 12000, 'El día que agendes', true);
insert into shipping_rates (city, department, price, eta_label, allows_home_slot) values ('Sabaneta', 'Antioquia', 12000, 'El día que agendes', true);
insert into shipping_rates (city, department, price, eta_label, allows_home_slot) values ('Itagüí', 'Antioquia', 12000, 'El día que agendes', true);
insert into shipping_rates (city, department, price, eta_label, allows_home_slot) values ('Bello', 'Antioquia', 12000, 'El día que agendes', true);
insert into shipping_rates (city, department, price, eta_label, allows_home_slot) values ('Bogotá', 'Cundinamarca', 18000, '2 a 3 días hábiles', false);
insert into shipping_rates (city, department, price, eta_label, allows_home_slot) values ('Cali', 'Valle del Cauca', 18000, '2 a 3 días hábiles', false);
insert into shipping_rates (city, department, price, eta_label, allows_home_slot) values ('Barranquilla', 'Atlántico', 20000, '3 a 4 días hábiles', false);
insert into shipping_rates (city, department, price, eta_label, allows_home_slot) values ('Cartagena', 'Bolívar', 20000, '3 a 4 días hábiles', false);
insert into shipping_rates (city, department, price, eta_label, allows_home_slot) values ('Pereira', 'Risaralda', 16000, '2 a 3 días hábiles', false);
insert into shipping_rates (city, department, price, eta_label, allows_home_slot) values ('Bucaramanga', 'Santander', 18000, '2 a 3 días hábiles', false);
insert into shipping_rates (city, department, price, eta_label, allows_home_slot) values ('Quibdó', 'Chocó', 25000, '3 a 5 días hábiles', false);
insert into shipping_rates (city, department, price, eta_label, allows_home_slot) values ('Otra ciudad', '—', 22000, '3 a 6 días hábiles', false);
insert into delivery_slots (label, start_time, end_time, capacity) values ('9:00 a 12:00 m', '09:00', '12:00', 8);
insert into delivery_slots (label, start_time, end_time, capacity) values ('2:00 a 5:00 pm', '14:00', '17:00', 8);
insert into delivery_slots (label, start_time, end_time, capacity) values ('6:00 a 8:00 pm', '18:00', '20:00', 6);
update store_settings set whatsapp = '573000000000', instagram = 'iconebrands', pickup_address = '[DIRECCIÓN DEL PUNTO], Medellín', pickup_hours = '[DÍAS Y HORAS]', deposit_pct = 50, returns_policy = '[TU POLÍTICA DE CAMBIOS]', hero_image = '/portada.webp' where id = 1;
commit;
