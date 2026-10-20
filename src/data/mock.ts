/**
 * Datos de ejemplo. Se usan cuando la web corre sin Supabase configurado
 * (modo demo). Los mismos datos están en supabase/seed.sql.
 * Precios de EJEMPLO: el cliente los reemplaza desde el panel.
 */
import type {
  Category, Collection, ComboType, DeliverySlot, Gender, Product, ProductTag,
  ShippingRate, StoreSettings, Variant,
} from '../lib/types'

const cat = (id: string, slug: string, name: string, kind: Category['kind'], sort: number, size_type: Category['size_type'], subs: string[]): Category => ({
  id, slug, name, kind, sort, size_type,
  image: `/categorias/${slug}.webp`,
  subcategories: subs.map((s, i) => ({
    id: `${id}-${i + 1}`,
    category_id: id,
    slug: s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '-'),
    name: s,
    sort: i + 1,
  })),
})

export const categories: Category[] = [
  cat('c1', 'zapatillas', 'Zapatillas', 'shoe', 1, 'shoe', ['Running', 'Lifestyle', 'Suela de cápsulas', 'Botas']),
  cat('c2', 'conjuntos', 'Conjuntos', 'set', 2, 'apparel', ['Felpa', 'Deportivos', 'Sudaderas', 'Lino']),
  cat('c3', 'buzos', 'Buzos', 'hoodie', 3, 'apparel', ['Con capucha', 'Con cremallera', 'Cuello redondo', 'Chaquetas']),
  cat('c4', 'camisetas', 'Camisetas', 'tee', 4, 'apparel', ['Oversize', 'Básicas pima', 'Gráficas', 'Polos']),
  cat('c5', 'pantalones', 'Pantalones', 'pants', 5, 'apparel', ['Joggers', 'Cargo', 'Jeans', 'Pantalonetas']),
  cat('c6', 'accesorios', 'Accesorios', 'acc', 6, 'one', ['Gorras', 'Medias', 'Bolsos', 'Riñoneras']),
]

const SHOE_SIZES = ['37', '38', '39', '40', '41', '42', '43', '44']
const APPAREL_SIZES = ['S', 'M', 'L', 'XL', 'XXL']

const slugify = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

let n = 0
function prod(
  name: string, catId: string, subIdx: number, gender: Gender, price: number,
  tags: ProductTag[], colors: [string, string][], opts: Partial<Product> = {},
): Product {
  n += 1
  const id = `p${n}`
  const category = categories.find((c) => c.id === catId)!
  const sizes = category.size_type === 'shoe' ? SHOE_SIZES : category.size_type === 'apparel' ? APPAREL_SIZES : ['Única']
  const variants: Variant[] = []
  colors.forEach(([cname, hex], ci) =>
    sizes.forEach((size, si) =>
      variants.push({
        id: `${id}-v${ci}-${si}`,
        product_id: id,
        color_name: cname,
        color_hex: hex,
        size,
        stock: (n + si + ci) % 7 === 0 ? 0 : 3 + ((n * 3 + si) % 6),
        sku: `IB-${id.toUpperCase()}-${ci}${size}`,
      }),
    ),
  )
  return {
    id,
    slug: slugify(name),
    name,
    description: opts.description ?? 'Prenda seleccionada por su material y acabados. [DESCRIPCIÓN DEL PRODUCTO]',
    material: opts.material ?? null,
    category_id: catId,
    subcategory_id: category.subcategories[subIdx]?.id ?? null,
    gender,
    price,
    compare_at_price: opts.compare_at_price ?? null,
    tags,
    best_rank: opts.best_rank ?? null,
    is_drop: opts.is_drop ?? false,
    drop_headline: opts.drop_headline ?? null,
    images: [],
    active: true,
    created_at: new Date(Date.now() - n * 86400000).toISOString(),
    variants,
  }
}

export const products: Product[] = [
  prod('Runner Burbuja Plata', 'c1', 2, 'unisex', 289900, ['nuevo'], [['Plata', '#C9C9CF'], ['Negro/Oro', '#111113']], {
    is_drop: true, drop_headline: 'Runner|Burbuja|Plata.',
    description: 'Suela de cápsulas de aire, capellada metalizada y horma cómoda para todo el día.', material: 'Sintético metalizado, suela de cápsulas',
  }),
  prod('Runner Burbuja Negro/Oro', 'c1', 2, 'unisex', 289900, ['top'], [['Negro/Oro', '#111113'], ['Blanco', '#F2F2F4']], {
    is_drop: true, drop_headline: 'Runner|Negro|& Oro.', description: 'La misma suela de cápsulas en negro con detalles dorados.',
  }),
  prod('Runner Degradé Azul', 'c1', 0, 'hombre', 269900, [], [['Azul', '#3D8BD4'], ['Negro', '#1A1A1D']], { best_rank: 2 }),
  prod('Runner Cápsula Naranja', 'c1', 0, 'unisex', 279900, ['nuevo'], [['Blanco/Naranja', '#F2F2F4']]),
  prod('Runner Cápsula Hielo', 'c1', 1, 'mujer', 279900, [], [['Hielo', '#9FB6D6']]),
  prod('Clásica Cuero Blanca', 'c1', 1, 'unisex', 219900, [], [['Blanco', '#F8F8F8']]),
  prod('Bota Urbana Negra', 'c1', 3, 'hombre', 309900, ['ultimos'], [['Negro', '#111113']]),
  prod('Conjunto Felpa Rojo', 'c2', 0, 'unisex', 239900, ['top'], [['Rojo', '#B3161E'], ['Negro', '#111113']], {
    best_rank: 1, is_drop: true, drop_headline: 'Conjunto|Felpa|Rojo.', description: 'Chaqueta con cremallera y jogger a juego en felpa turca de alto gramaje.', material: 'Felpa turca',
  }),
  prod('Conjunto Felpa Negro', 'c2', 0, 'unisex', 239900, [], [['Negro', '#111113'], ['Gris', '#8A8A92']]),
  prod('Conjunto Deportivo Gris', 'c2', 1, 'hombre', 199900, [], [['Gris', '#8A8A92']]),
  prod('Sudadera Retro Azul', 'c2', 2, 'mujer', 189900, ['nuevo'], [['Azul', '#1C2540']]),
  prod('Buzo Capucha Oversize', 'c3', 0, 'unisex', 169900, ['nuevo'], [['Negro', '#111113'], ['Hueso', '#EDEDF0']], {
    is_drop: true, drop_headline: 'Buzo|Oversize|Negro.', description: 'French terry de 380 g, capucha doble y caída pesada.', material: 'French terry 380 g',
  }),
  prod('Buzo Cremallera Premium', 'c3', 1, 'unisex', 179900, [], [['Negro', '#111113'], ['Azul noche', '#1C2540']], { best_rank: 4 }),
  prod('Buzo Cuello Redondo', 'c3', 2, 'mujer', 149900, [], [['Gris', '#8A8A92']]),
  prod('Chaqueta Bomber', 'c3', 3, 'hombre', 229900, ['top'], [['Negro', '#111113']]),
  prod('Camiseta Gráfica Negra', 'c4', 2, 'unisex', 89900, ['top'], [['Negro', '#111113']], { best_rank: 3 }),
  prod('Camiseta Pima Básica', 'c4', 1, 'unisex', 69900, [], [['Blanco', '#F2F2F4'], ['Negro', '#111113'], ['Gris', '#8A8A92']], { material: 'Algodón pima peruano' }),
  prod('Camiseta Oversize 240 g', 'c4', 0, 'unisex', 79900, [], [['Negro', '#111113'], ['Plata', '#C9C9CF']], { material: 'Tejido turco 240 g' }),
  prod('Polo Piqué Clásico', 'c4', 3, 'hombre', 99900, [], [['Negro', '#111113'], ['Blanco', '#F2F2F4']], { material: 'Piqué de algodón pima' }),
  prod('Jogger Felpa Negro', 'c5', 0, 'unisex', 119900, [], [['Negro', '#111113']]),
  prod('Cargo Premium Arena', 'c5', 1, 'hombre', 139900, ['nuevo'], [['Arena', '#C8B89A']]),
  prod('Jean Recto Lavado', 'c5', 2, 'mujer', 149900, [], [['Azul', '#4A6A8E']]),
  prod('Pantaloneta Felpa', 'c5', 3, 'unisex', 79900, [], [['Negro', '#111113'], ['Gris', '#8A8A92']]),
  prod('Gorra Bordada Negra', 'c6', 0, 'unisex', 59900, [], [['Negro', '#111113']]),
  prod('Pack Medias x3', 'c6', 1, 'unisex', 39900, ['top'], [['Blanco', '#F2F2F4']]),
  prod('Bolso Cruzado', 'c6', 2, 'unisex', 89900, [], [['Negro', '#111113']]),
  prod('Riñonera Técnica', 'c6', 3, 'unisex', 69900, [], [['Negro', '#111113']]),
]

const ids = (...names: string[]) => names.map((nm) => products.find((p) => p.name === nm)!.id)

export const collections: Collection[] = [
  { id: 'col1', slug: 'chrome-series', name: 'Chrome Series', note: 'último drop', description: 'Plateados, metalizados y suelas de cápsulas.', cover_image: null, theme: 'steel', is_featured: true, sort: 1,
    product_ids: ids('Runner Burbuja Plata', 'Runner Burbuja Negro/Oro', 'Runner Cápsula Hielo', 'Camiseta Oversize 240 g', 'Buzo Capucha Oversize') },
  { id: 'col2', slug: 'black-edition', name: 'Black Edition', note: 'todo en negro', description: 'Básicos oscuros que combinan con todo.', cover_image: null, theme: 'dark', is_featured: false, sort: 2,
    product_ids: ids('Conjunto Felpa Negro', 'Buzo Cremallera Premium', 'Camiseta Gráfica Negra', 'Jogger Felpa Negro', 'Bota Urbana Negra', 'Gorra Bordada Negra') },
  { id: 'col3', slug: 'pima-essentials', name: 'Pima Essentials', note: 'suave de verdad', description: 'Camisetas y polos en algodón pima peruano.', cover_image: null, theme: 'light', is_featured: false, sort: 3,
    product_ids: ids('Camiseta Pima Básica', 'Polo Piqué Clásico') },
  { id: 'col4', slug: 'felpa-season', name: 'Felpa Season', note: 'para el frío', description: 'Conjuntos y buzos en felpa turca de alto gramaje.', cover_image: null, theme: 'red', is_featured: false, sort: 4,
    product_ids: ids('Conjunto Felpa Rojo', 'Conjunto Felpa Negro', 'Buzo Capucha Oversize', 'Pantaloneta Felpa') },
  { id: 'col5', slug: 'street-turco', name: 'Street Turco', note: 'oversize', description: 'Siluetas amplias, cargos y gráficos en la espalda.', cover_image: null, theme: 'dark', is_featured: false, sort: 5,
    product_ids: ids('Camiseta Oversize 240 g', 'Cargo Premium Arena', 'Chaqueta Bomber', 'Camiseta Gráfica Negra') },
]

export const comboTypes: ComboType[] = [
  { id: 'cb1', slug: 'outfit-completo', name: 'Outfit completo', description: 'Arriba + abajo + zapatillas', discount_pct: 15, active: true, sort: 1,
    slots: [{ label: 'Arriba · camiseta o buzo', categories: ['camisetas', 'buzos'] }, { label: 'Abajo · pantalón', categories: ['pantalones'] }, { label: 'Zapatillas', categories: ['zapatillas'] }] },
  { id: 'cb2', slug: 'conjunto-tenis', name: 'Conjunto + tenis', description: 'Un conjunto y unas zapatillas', discount_pct: 10, active: true, sort: 2,
    slots: [{ label: 'Conjunto', categories: ['conjuntos'] }, { label: 'Zapatillas', categories: ['zapatillas'] }] },
  { id: 'cb3', slug: 'pack-camisetas', name: 'Pack x3 camisetas', description: 'Tres camisetas a tu gusto', discount_pct: 12, active: true, sort: 3,
    slots: [{ label: 'Camiseta 1', categories: ['camisetas'] }, { label: 'Camiseta 2', categories: ['camisetas'] }, { label: 'Camiseta 3', categories: ['camisetas'] }] },
  { id: 'cb4', slug: 'buzo-jogger', name: 'Buzo + jogger', description: 'El combo de calle', discount_pct: 8, active: true, sort: 4,
    slots: [{ label: 'Buzo', categories: ['buzos'] }, { label: 'Pantalón', categories: ['pantalones'] }] },
]

export const shippingRates: ShippingRate[] = [
  { id: 's1', city: 'Medellín', department: 'Antioquia', price: 10000, eta_label: 'El día que agendes', allows_home_slot: true },
  { id: 's2', city: 'Envigado', department: 'Antioquia', price: 12000, eta_label: 'El día que agendes', allows_home_slot: true },
  { id: 's3', city: 'Sabaneta', department: 'Antioquia', price: 12000, eta_label: 'El día que agendes', allows_home_slot: true },
  { id: 's4', city: 'Itagüí', department: 'Antioquia', price: 12000, eta_label: 'El día que agendes', allows_home_slot: true },
  { id: 's5', city: 'Bello', department: 'Antioquia', price: 12000, eta_label: 'El día que agendes', allows_home_slot: true },
  { id: 's6', city: 'Bogotá', department: 'Cundinamarca', price: 18000, eta_label: '2 a 3 días hábiles', allows_home_slot: false },
  { id: 's7', city: 'Cali', department: 'Valle del Cauca', price: 18000, eta_label: '2 a 3 días hábiles', allows_home_slot: false },
  { id: 's8', city: 'Barranquilla', department: 'Atlántico', price: 20000, eta_label: '3 a 4 días hábiles', allows_home_slot: false },
  { id: 's9', city: 'Cartagena', department: 'Bolívar', price: 20000, eta_label: '3 a 4 días hábiles', allows_home_slot: false },
  { id: 's10', city: 'Pereira', department: 'Risaralda', price: 16000, eta_label: '2 a 3 días hábiles', allows_home_slot: false },
  { id: 's11', city: 'Bucaramanga', department: 'Santander', price: 18000, eta_label: '2 a 3 días hábiles', allows_home_slot: false },
  { id: 's12', city: 'Quibdó', department: 'Chocó', price: 25000, eta_label: '3 a 5 días hábiles', allows_home_slot: false },
  { id: 's13', city: 'Otra ciudad', department: '—', price: 22000, eta_label: '3 a 6 días hábiles', allows_home_slot: false },
]

export const deliverySlots: DeliverySlot[] = [
  { id: 'd1', label: '9:00 a 12:00 m', start_time: '09:00', end_time: '12:00', capacity: 8, active: true },
  { id: 'd2', label: '2:00 a 5:00 pm', start_time: '14:00', end_time: '17:00', capacity: 8, active: true },
  { id: 'd3', label: '6:00 a 8:00 pm', start_time: '18:00', end_time: '20:00', capacity: 6, active: true },
]

export const settings: StoreSettings = {
  whatsapp: '573000000000',
  instagram: 'iconebrands',
  pickup_address: '[DIRECCIÓN DEL PUNTO], Medellín',
  pickup_hours: '[DÍAS Y HORAS]',
  deposit_pct: 50,
  returns_policy: '[TU POLÍTICA DE CAMBIOS]',
  hero_image: '/portada.webp',
  hero_kicker: 'Nueva colección',
  hero_title: 'Hecho diferente.|Hecho para brillar.',
  hero_subtitle: 'Ropa y zapatillas premium en textil turco y peruano. Agenda tu entrega y paga seguro.',
  shop_video: null,
}
