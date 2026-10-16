import { supabase } from './supabase'
import type {
  Category, CheckoutPayload, CheckoutResult, Collection, ComboType, DeliverySlot, Order,
  OrderStatus, Product, ShippingRate, StoreSettings, Variant,
} from './types'
import * as mock from '@/data/mock'
import { priceOrder } from './pricing'

export interface Catalog {
  categories: Category[]
  products: Product[]
  collections: Collection[]
  comboTypes: ComboType[]
  shippingRates: ShippingRate[]
  deliverySlots: DeliverySlot[]
  settings: StoreSettings
}

function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message)
  return res.data as T
}

/* ------------------------------------------------------------------ */
/* Catálogo                                                            */
/* ------------------------------------------------------------------ */

export async function loadCatalog(opts: { includeInactive?: boolean } = {}): Promise<Catalog> {
  if (!supabase) {
    return {
      categories: mock.categories,
      products: opts.includeInactive ? mock.products : mock.products.filter((p) => p.active),
      collections: mock.collections,
      comboTypes: mock.comboTypes,
      shippingRates: mock.shippingRates,
      deliverySlots: mock.deliverySlots,
      settings: mock.settings,
    }
  }
  let productQuery = supabase.from('products').select('*, variants:product_variants(*)').order('created_at', { ascending: false })
  if (!opts.includeInactive) productQuery = productQuery.eq('active', true)

  const [cats, prods, cols, combos, rates, slots, sets] = await Promise.all([
    supabase.from('categories').select('*, subcategories(*)').order('sort'),
    productQuery,
    supabase.from('collections').select('*, collection_products(product_id, sort)').order('sort'),
    supabase.from('combo_types').select('*').eq('active', true).order('sort'),
    supabase.from('shipping_rates').select('*').order('price'),
    supabase.from('delivery_slots').select('*').eq('active', true).order('start_time'),
    supabase.from('store_settings').select('*').eq('id', 1).single(),
  ])

  const categories = must(cats) as (Category & { subcategories: Category['subcategories'] })[]
  categories.forEach((c) => c.subcategories.sort((a, b) => a.sort - b.sort))

  const collections = (must(cols) as (Omit<Collection, 'product_ids'> & { collection_products: { product_id: string; sort: number }[] })[]).map(
    ({ collection_products, ...c }) => ({
      ...c,
      product_ids: [...collection_products].sort((a, b) => a.sort - b.sort).map((x) => x.product_id),
    }),
  )

  return {
    categories,
    products: must(prods) as Product[],
    collections,
    comboTypes: must(combos) as ComboType[],
    shippingRates: must(rates) as ShippingRate[],
    deliverySlots: must(slots) as DeliverySlot[],
    settings: must(sets) as StoreSettings,
  }
}

/** Cupos restantes por franja para una fecha. */
export async function slotAvailability(date: string): Promise<Record<string, number>> {
  if (!supabase) {
    const used: Record<string, number> = {}
    demoOrders().filter((o) => o.delivery_date === date && o.status !== 'cancelado').forEach((o) => {
      const slot = mock.deliverySlots.find((s) => s.label === o.delivery_slot_label)
      if (slot) used[slot.id] = (used[slot.id] ?? 0) + 1
    })
    return Object.fromEntries(mock.deliverySlots.map((s) => [s.id, s.capacity - (used[s.id] ?? 0)]))
  }
  const rows = must(await supabase.rpc('slot_availability', { p_date: date })) as { slot_id: string; remaining: number }[]
  return Object.fromEntries(rows.map((r) => [r.slot_id, r.remaining]))
}

/* ------------------------------------------------------------------ */
/* Pedidos (cliente)                                                   */
/* ------------------------------------------------------------------ */

export async function createOrder(payload: CheckoutPayload): Promise<CheckoutResult> {
  if (!supabase) return demoCreateOrder(payload)
  const { data, error } = await supabase.functions.invoke<CheckoutResult>('create-order', { body: payload })
  if (error) {
    // supabase-js envuelve el error HTTP; intentamos leer el mensaje del cuerpo
    const ctx = (error as { context?: Response }).context
    if (ctx && typeof ctx.json === 'function') {
      const body = await ctx.json().catch(() => null)
      if (body?.error) throw new Error(body.error)
    }
    throw new Error(error.message)
  }
  return data!
}

export async function trackOrder(code: string, email: string): Promise<Order | null> {
  if (!supabase) {
    return demoOrders().find((o) => o.code === code.trim().toUpperCase() && o.customer_email.toLowerCase() === email.trim().toLowerCase()) ?? null
  }
  const { data, error } = await supabase.functions.invoke<{ order: Order | null }>('track-order', { body: { code, email } })
  if (error) throw new Error(error.message)
  return data?.order ?? null
}

/* ------------------------------------------------------------------ */
/* Admin                                                               */
/* ------------------------------------------------------------------ */

export async function adminListOrders(): Promise<Order[]> {
  if (!supabase) return demoOrders()
  return must(
    await supabase.from('orders').select('*, items:order_items(*)').order('created_at', { ascending: false }).limit(300),
  ) as Order[]
}

export async function adminUpdateOrder(
  id: string,
  patch: { status?: OrderStatus; carrier?: string | null; tracking_number?: string | null; notes?: string | null },
): Promise<void> {
  if (!supabase) {
    saveDemoOrders(demoOrders().map((o) => (o.id === id ? { ...o, ...patch, updated_at: new Date().toISOString() } : o)))
    return
  }
  // La función valida que sea admin, actualiza y manda el correo al cliente
  const { error } = await supabase.functions.invoke('update-order-status', { body: { id, ...patch } })
  if (error) throw new Error(error.message)
}

export async function adminSaveProduct(p: Omit<Product, 'variants' | 'created_at'> & { created_at?: string }): Promise<Product> {
  if (!supabase) {
    const existing = mock.products.find((x) => x.id === p.id)
    if (existing) Object.assign(existing, p)
    else mock.products.unshift({ ...p, created_at: new Date().toISOString(), variants: [] })
    return mock.products.find((x) => x.id === p.id)!
  }
  const { created_at: _ignored, ...row } = p
  void _ignored
  return must(await supabase.from('products').upsert(row).select('*, variants:product_variants(*)').single()) as Product
}

export async function adminSaveVariants(productId: string, variants: Variant[], removedIds: string[]): Promise<void> {
  if (!supabase) {
    const prod = mock.products.find((x) => x.id === productId)
    if (prod) prod.variants = variants
    return
  }
  if (removedIds.length) must(await supabase.from('product_variants').delete().in('id', removedIds))
  if (variants.length) must(await supabase.from('product_variants').upsert(variants.map((v) => ({ ...v, product_id: productId }))))
}

export async function adminUploadImage(file: File): Promise<string> {
  if (!supabase) return URL.createObjectURL(file)
  const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg'
  const path = `${crypto.randomUUID()}.${ext}`
  must(await supabase.storage.from('products').upload(path, file, { cacheControl: '31536000', upsert: false }))
  return supabase.storage.from('products').getPublicUrl(path).data.publicUrl
}

/* ------------------------------------------------------------------ */
/* Modo demo: pedidos guardados en este navegador                      */
/* ------------------------------------------------------------------ */

const DEMO_KEY = 'icone-demo-orders'
let memoryOrders: Order[] | null = null

function demoOrders(): Order[] {
  if (memoryOrders) return memoryOrders
  try {
    const raw = localStorage.getItem(DEMO_KEY)
    memoryOrders = raw ? (JSON.parse(raw) as Order[]) : []
  } catch {
    memoryOrders = []
  }
  return memoryOrders
}

function saveDemoOrders(list: Order[]) {
  memoryOrders = list
  try {
    localStorage.setItem(DEMO_KEY, JSON.stringify(list))
  } catch {
    /* almacenamiento bloqueado: queda en memoria */
  }
}

function demoCreateOrder(payload: CheckoutPayload): CheckoutResult {
  const variants = mock.products.flatMap((p) => p.variants.map((v) => ({ v, p })))
  const lines = payload.items.map((it) => {
    const hit = variants.find((x) => x.v.id === it.variant_id)
    if (!hit) throw new Error('Un producto del carrito ya no existe.')
    if (hit.v.stock < it.qty) throw new Error(`No hay suficientes unidades de ${hit.p.name} talla ${hit.v.size}.`)
    return { ...it, p: hit.p, v: hit.v, unit_price: hit.p.price }
  })
  const comboDiscounts: Record<string, number> = {}
  payload.combos.forEach((c) => {
    comboDiscounts[c.ref] = mock.comboTypes.find((t) => t.slug === c.combo_slug)?.discount_pct ?? 0
  })
  const rate = mock.shippingRates.find((r) => r.city === payload.delivery.city)
  const slot = mock.deliverySlots.find((s) => s.id === payload.delivery.slot_id)
  const price = priceOrder({
    lines, comboDiscounts, deliveryType: payload.delivery.type, shippingRate: rate?.price ?? 0,
    payMode: payload.pay_mode, paymentMethod: payload.payment_method, depositPct: mock.settings.deposit_pct,
  })
  const code = `IB-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  const order: Order = {
    id, code,
    status: payload.payment_method === 'contraentrega' ? 'por_confirmar' : payload.pay_mode === 'abono' ? 'abonado' : 'pagado',
    customer_name: payload.customer.name, customer_phone: payload.customer.phone, customer_email: payload.customer.email,
    customer_document: payload.customer.document, delivery_type: payload.delivery.type, city: payload.delivery.city,
    address: payload.delivery.address ?? null, delivery_date: payload.delivery.date, delivery_slot_label: slot?.label ?? '',
    subtotal: price.subtotal, discount: price.discount, shipping: price.shipping, total: price.total,
    pay_mode: payload.pay_mode, payment_method: payload.payment_method, amount_due_now: price.dueNow, amount_paid: price.dueNow,
    carrier: null, tracking_number: null, notes: payload.notes ?? null, created_at: now, updated_at: now,
    items: lines.map((l, i) => ({
      id: `${id}-${i}`, order_id: id, product_id: l.p.id, variant_id: l.v.id, product_name: l.p.name,
      color_name: l.v.color_name, size: l.v.size, qty: l.qty, unit_price: l.unit_price, combo_ref: l.combo_ref ?? null,
    })),
  }
  lines.forEach((l) => { l.v.stock -= l.qty })
  saveDemoOrders([order, ...demoOrders()])
  return { code, checkout_url: null, amount_due_now: price.dueNow }
}
