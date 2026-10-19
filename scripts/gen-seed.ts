/**
 * Genera supabase/seed.sql a partir de src/data/mock.ts
 * Uso: npx tsx scripts/gen-seed.ts
 */
import { writeFileSync } from 'node:fs'
import * as m from '../src/data/mock'

const q = (v: unknown): string => {
  if (v === null || v === undefined) return 'null'
  if (typeof v === 'number' || typeof v === 'boolean') return String(v)
  if (Array.isArray(v)) return `array[${v.map(q).join(',')}]::text[]`
  return `'${String(v).replace(/'/g, "''")}'`
}

const out: string[] = ['-- Datos de ejemplo (generado por scripts/gen-seed.ts). Precios de EJEMPLO.', 'begin;']

for (const c of m.categories) {
  out.push(`insert into categories (slug, name, kind, size_type, sort, image) values (${q(c.slug)}, ${q(c.name)}, ${q(c.kind)}, ${q(c.size_type)}, ${c.sort}, ${q(c.image ?? null)});`)
  for (const s of c.subcategories) {
    out.push(`insert into subcategories (category_id, slug, name, sort) select id, ${q(s.slug)}, ${q(s.name)}, ${s.sort} from categories where slug = ${q(c.slug)};`)
  }
}

for (const p of m.products) {
  const c = m.categories.find((x) => x.id === p.category_id)!
  const s = c.subcategories.find((x) => x.id === p.subcategory_id)
  out.push(
    `insert into products (slug, name, description, material, category_id, subcategory_id, gender, price, compare_at_price, tags, best_rank, is_drop, drop_headline)
select ${q(p.slug)}, ${q(p.name)}, ${q(p.description)}, ${q(p.material)}, c.id, ${s ? `(select id from subcategories where category_id = c.id and slug = ${q(s.slug)})` : 'null'}, ${q(p.gender)}, ${p.price}, ${q(p.compare_at_price)}, ${p.tags.length ? q(p.tags) : "'{}'"}, ${q(p.best_rank)}, ${p.is_drop}, ${q(p.drop_headline)}
from categories c where c.slug = ${q(c.slug)};`,
  )
  for (const v of p.variants) {
    out.push(`insert into product_variants (product_id, color_name, color_hex, size, stock, sku) select id, ${q(v.color_name)}, ${q(v.color_hex)}, ${q(v.size)}, ${v.stock}, ${q(v.sku)} from products where slug = ${q(p.slug)};`)
  }
}

for (const col of m.collections) {
  out.push(`insert into collections (slug, name, note, description, theme, is_featured, sort) values (${q(col.slug)}, ${q(col.name)}, ${q(col.note)}, ${q(col.description)}, ${q(col.theme)}, ${col.is_featured}, ${col.sort});`)
  col.product_ids.forEach((pid, i) => {
    const p = m.products.find((x) => x.id === pid)!
    out.push(`insert into collection_products (collection_id, product_id, sort) select c.id, p.id, ${i} from collections c, products p where c.slug = ${q(col.slug)} and p.slug = ${q(p.slug)};`)
  })
}

for (const cb of m.comboTypes) {
  out.push(`insert into combo_types (slug, name, description, discount_pct, slots, sort) values (${q(cb.slug)}, ${q(cb.name)}, ${q(cb.description)}, ${cb.discount_pct}, ${q(JSON.stringify(cb.slots))}::jsonb, ${cb.sort});`)
}

for (const r of m.shippingRates) {
  out.push(`insert into shipping_rates (city, department, price, eta_label, allows_home_slot) values (${q(r.city)}, ${q(r.department)}, ${r.price}, ${q(r.eta_label)}, ${r.allows_home_slot});`)
}

for (const d of m.deliverySlots) {
  out.push(`insert into delivery_slots (label, start_time, end_time, capacity) values (${q(d.label)}, ${q(d.start_time)}, ${q(d.end_time)}, ${d.capacity});`)
}

const st = m.settings
out.push(`update store_settings set whatsapp = ${q(st.whatsapp)}, instagram = ${q(st.instagram)}, pickup_address = ${q(st.pickup_address)}, pickup_hours = ${q(st.pickup_hours)}, deposit_pct = ${st.deposit_pct}, returns_policy = ${q(st.returns_policy)}, hero_image = ${q(st.hero_image)} where id = 1;`)
out.push('commit;', '')

writeFileSync(new URL('../supabase/seed.sql', import.meta.url), out.join('\n'))
console.log(`seed.sql: ${out.length} líneas`)
