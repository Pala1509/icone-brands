import { supabase } from './supabase'
import type {
  Category, CheckoutPayload, CheckoutResult, Collection, ComboType, Customer, DeliverySlot, InventoryMovement, Order,
  OrderStatus, Product, Profile, Purchase, PurchaseItem, ShippingRate, StoreSettings, Subcategory, Supplier, Variant,
} from './types'
import * as mock from '@/data/mock'
import { priceOrder } from './pricing'
import { demoDB, demoSessionUser, nextMovementId, saveDemo } from './demoStore'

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
  if (res.error) throw new Error(friendly(res.error.message))
  return res.data as T
}

/** Traduce los errores más comunes de Postgres a algo entendible */
function friendly(msg: string): string {
  if (/violates foreign key/i.test(msg)) return 'No se puede borrar porque tiene productos, pedidos o compras asociados. Mejor ocúltalo.'
  if (/duplicate key/i.test(msg)) return 'Ya existe un registro con ese nombre o código.'
  if (/row-level security/i.test(msg)) return 'No tienes permiso para hacer esto.'
  return msg
}

const uid = () => crypto.randomUUID()

/* ------------------------------------------------------------------ */
/* Catálogo                                                            */
/* ------------------------------------------------------------------ */

export async function loadCatalog(opts: { includeInactive?: boolean } = {}): Promise<Catalog> {
  const all = !!opts.includeInactive
  if (!supabase) {
    return {
      categories: mock.categories,
      products: all ? mock.products : mock.products.filter((p) => p.active),
      collections: mock.collections,
      comboTypes: all ? mock.comboTypes : mock.comboTypes.filter((c) => c.active),
      shippingRates: mock.shippingRates,
      deliverySlots: all ? mock.deliverySlots : mock.deliverySlots.filter((s) => s.active),
      settings: mock.settings,
    }
  }
  let productQuery = supabase.from('products').select('*, variants:product_variants(*)').order('created_at', { ascending: false })
  if (!all) productQuery = productQuery.eq('active', true)
  let comboQuery = supabase.from('combo_types').select('*').order('sort')
  if (!all) comboQuery = comboQuery.eq('active', true)
  let slotQuery = supabase.from('delivery_slots').select('*').order('start_time')
  if (!all) slotQuery = slotQuery.eq('active', true)

  const [cats, prods, cols, combos, rates, slots, sets] = await Promise.all([
    supabase.from('categories').select('*, subcategories(*)').order('sort'),
    productQuery,
    supabase.from('collections').select('*, collection_products(product_id, sort)').order('sort'),
    comboQuery,
    supabase.from('shipping_rates').select('*').order('price'),
    slotQuery,
    supabase.from('store_settings').select('*').eq('id', 1).single(),
  ])

  const categories = must(cats) as Category[]
  categories.forEach((c) => c.subcategories.sort((a, b) => a.sort - b.sort))
  const collections = (must(cols) as (Omit<Collection, 'product_ids'> & { collection_products: { product_id: string; sort: number }[] })[]).map(
    ({ collection_products, ...c }) => ({ ...c, product_ids: [...collection_products].sort((a, b) => a.sort - b.sort).map((x) => x.product_id) }),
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
    demoDB().orders.filter((o) => o.delivery_date === date && !['cancelado', 'pago_fallido'].includes(o.status)).forEach((o) => {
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
    return demoDB().orders.find((o) => o.code === code.trim().toUpperCase() && o.customer_email.toLowerCase() === email.trim().toLowerCase()) ?? null
  }
  const { data, error } = await supabase.functions.invoke<{ order: Order | null }>('track-order', { body: { code, email } })
  if (error) throw new Error(error.message)
  return data?.order ?? null
}

/** Pedidos de la cuenta con sesión iniciada */
export async function myOrders(): Promise<Order[]> {
  if (!supabase) {
    const u = demoSessionUser()
    return u ? demoDB().orders.filter((o) => o.user_id === u.id) : []
  }
  const { data: s } = await supabase.auth.getUser()
  if (!s.user) return []
  return must(
    await supabase.from('orders').select('*, items:order_items(*)').eq('user_id', s.user.id).order('created_at', { ascending: false }),
  ) as Order[]
}

/* ------------------------------------------------------------------ */
/* Perfil del cliente                                                  */
/* ------------------------------------------------------------------ */

export async function getProfile(userId: string): Promise<Profile | null> {
  if (!supabase) return demoDB().users.find((u) => u.id === userId)?.profile ?? null
  const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
  return (data as Profile) ?? null
}

export async function updateProfile(p: Profile): Promise<void> {
  if (!supabase) {
    saveDemo((db) => { const u = db.users.find((x) => x.id === p.id); if (u) u.profile = p })
    return
  }
  must(await supabase.from('profiles').update({
    full_name: p.full_name, phone: p.phone, document: p.document, city: p.city, address: p.address, accepts_marketing: p.accepts_marketing,
  }).eq('id', p.id))
}

/* ------------------------------------------------------------------ */
/* Admin · pedidos                                                     */
/* ------------------------------------------------------------------ */

export async function adminListOrders(): Promise<Order[]> {
  if (!supabase) return demoDB().orders
  return must(await supabase.from('orders').select('*, items:order_items(*)').order('created_at', { ascending: false }).limit(500)) as Order[]
}

export async function adminUpdateOrder(
  id: string,
  patch: { status?: OrderStatus; carrier?: string | null; tracking_number?: string | null; notes?: string | null },
): Promise<void> {
  if (!supabase) {
    saveDemo((db) => {
      const o = db.orders.find((x) => x.id === id)
      if (!o) return
      if (patch.status === 'cancelado' && o.status !== 'cancelado') demoMoveStock(o.items.map((i) => [i.variant_id, i.qty]), 'devolucion', o.code)
      if (patch.status === 'entregado') o.amount_paid = o.total
      Object.assign(o, patch, { updated_at: new Date().toISOString() })
    })
    return
  }
  const { error } = await supabase.functions.invoke('update-order-status', { body: { id, ...patch } })
  if (error) throw new Error(error.message)
}

/* ------------------------------------------------------------------ */
/* Admin · productos                                                   */
/* ------------------------------------------------------------------ */

export async function adminSaveProduct(p: Omit<Product, 'variants' | 'created_at'> & { created_at?: string }): Promise<void> {
  if (!supabase) {
    const existing = mock.products.find((x) => x.id === p.id)
    if (existing) Object.assign(existing, p)
    else mock.products.unshift({ ...p, created_at: new Date().toISOString(), variants: [] })
    return
  }
  const { created_at: _ignored, ...row } = p
  void _ignored
  must(await supabase.from('products').upsert(row))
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
  const path = `${uid()}.${ext}`
  must(await supabase.storage.from('products').upload(path, file, { cacheControl: '31536000', upsert: false }))
  return supabase.storage.from('products').getPublicUrl(path).data.publicUrl
}

/* ------------------------------------------------------------------ */
/* Admin · inventario                                                  */
/* ------------------------------------------------------------------ */

function demoMoveStock(lines: [string, number][], reason: InventoryMovement['reason'], ref: string | null, note: string | null = null) {
  const db = demoDB()
  for (const [variantId, qty] of lines) {
    const v = mock.products.flatMap((p) => p.variants).find((x) => x.id === variantId)
    if (!v) continue
    const delta = reason === 'venta' ? -qty : qty
    v.stock = Math.max(0, v.stock + delta)
    db.movements.unshift({ id: nextMovementId(), variant_id: variantId, delta, reason, ref, note, created_at: new Date().toISOString() })
  }
}

export async function adminAdjustStock(variantId: string, newStock: number, note: string | null): Promise<void> {
  if (!supabase) {
    const v = mock.products.flatMap((p) => p.variants).find((x) => x.id === variantId)
    if (!v || v.stock === newStock) return
    saveDemo((db) => {
      db.movements.unshift({ id: nextMovementId(), variant_id: variantId, delta: newStock - v.stock, reason: 'ajuste', ref: null, note, created_at: new Date().toISOString() })
      v.stock = newStock
    })
    return
  }
  must(await supabase.rpc('adjust_stock', { p_variant: variantId, p_new_stock: newStock, p_note: note }))
}

export async function adminListMovements(limit = 200): Promise<InventoryMovement[]> {
  if (!supabase) return demoDB().movements.slice(0, limit)
  return must(await supabase.from('inventory_movements').select('*').order('created_at', { ascending: false }).limit(limit)) as InventoryMovement[]
}

/* ------------------------------------------------------------------ */
/* Admin · compras a proveedores                                       */
/* ------------------------------------------------------------------ */

export async function adminListSuppliers(): Promise<Supplier[]> {
  if (!supabase) return demoDB().suppliers
  return must(await supabase.from('suppliers').select('*').order('name')) as Supplier[]
}

export async function adminSaveSupplier(s: Supplier): Promise<void> {
  if (!supabase) {
    saveDemo((db) => { const i = db.suppliers.findIndex((x) => x.id === s.id); if (i >= 0) db.suppliers[i] = s; else db.suppliers.push(s) })
    return
  }
  must(await supabase.from('suppliers').upsert(s))
}

export async function adminDeleteSupplier(id: string): Promise<void> {
  if (!supabase) { saveDemo((db) => { db.suppliers = db.suppliers.filter((x) => x.id !== id) }); return }
  must(await supabase.from('suppliers').delete().eq('id', id))
}

export async function adminListPurchases(): Promise<Purchase[]> {
  if (!supabase) return demoDB().purchases
  return must(await supabase.from('purchases').select('*, items:purchase_items(*)').order('created_at', { ascending: false }).limit(200)) as Purchase[]
}

/** Guarda una compra en borrador con sus líneas (reemplaza las líneas). */
export async function adminSavePurchase(p: Purchase): Promise<void> {
  const total = p.items.reduce((s, i) => s + i.qty * i.unit_cost, 0)
  if (!supabase) {
    saveDemo((db) => {
      const row = { ...p, total_cost: total }
      const i = db.purchases.findIndex((x) => x.id === p.id)
      if (i >= 0) db.purchases[i] = row
      else db.purchases.unshift(row)
    })
    return
  }
  const { items, ...row } = p
  must(await supabase.from('purchases').upsert({ id: row.id, supplier_id: row.supplier_id, invoice_ref: row.invoice_ref, notes: row.notes, ordered_at: row.ordered_at, total_cost: total }))
  must(await supabase.from('purchase_items').delete().eq('purchase_id', p.id))
  if (items.length) {
    must(await supabase.from('purchase_items').insert(items.map((i: PurchaseItem) => ({ purchase_id: p.id, variant_id: i.variant_id, qty: i.qty, unit_cost: i.unit_cost }))))
  }
}

export async function adminReceivePurchase(id: string): Promise<void> {
  if (!supabase) {
    saveDemo((db) => {
      const p = db.purchases.find((x) => x.id === id)
      if (!p || p.status !== 'borrador') throw new Error('Esta compra ya fue procesada')
      demoMoveStock(p.items.map((i) => [i.variant_id, i.qty]), 'compra', p.code)
      p.status = 'recibida'
      p.received_at = new Date().toISOString()
    })
    return
  }
  must(await supabase.rpc('receive_purchase', { p_purchase: id }))
}

export async function adminCancelPurchase(id: string): Promise<void> {
  if (!supabase) { saveDemo((db) => { const p = db.purchases.find((x) => x.id === id); if (p && p.status === 'borrador') p.status = 'anulada' }); return }
  must(await supabase.from('purchases').update({ status: 'anulada' }).eq('id', id).eq('status', 'borrador'))
}

export const newPurchase = (): Purchase => ({
  id: uid(),
  code: `CP-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
  supplier_id: null, status: 'borrador', invoice_ref: null, notes: null, total_cost: 0,
  ordered_at: new Date().toISOString().slice(0, 10), received_at: null, created_at: new Date().toISOString(), items: [],
})

/* ------------------------------------------------------------------ */
/* Admin · catálogo (categorías, colecciones, combos)                  */
/* ------------------------------------------------------------------ */

export async function adminSaveCategory(c: Omit<Category, 'subcategories'>): Promise<void> {
  if (!supabase) {
    const e = mock.categories.find((x) => x.id === c.id)
    if (e) Object.assign(e, c)
    else mock.categories.push({ ...c, subcategories: [] })
    return
  }
  must(await supabase.from('categories').upsert(c))
}

export async function adminDeleteCategory(id: string): Promise<void> {
  if (!supabase) {
    if (mock.products.some((p) => p.category_id === id)) throw new Error('No se puede borrar: tiene productos.')
    mock.categories.splice(mock.categories.findIndex((c) => c.id === id), 1)
    return
  }
  must(await supabase.from('categories').delete().eq('id', id))
}

export async function adminSaveSubcategory(s: Subcategory): Promise<void> {
  if (!supabase) {
    const cat = mock.categories.find((c) => c.id === s.category_id)
    if (!cat) return
    const i = cat.subcategories.findIndex((x) => x.id === s.id)
    if (i >= 0) cat.subcategories[i] = s
    else cat.subcategories.push(s)
    return
  }
  must(await supabase.from('subcategories').upsert(s))
}

export async function adminDeleteSubcategory(s: Subcategory): Promise<void> {
  if (!supabase) {
    const cat = mock.categories.find((c) => c.id === s.category_id)
    if (cat) cat.subcategories = cat.subcategories.filter((x) => x.id !== s.id)
    mock.products.forEach((p) => { if (p.subcategory_id === s.id) p.subcategory_id = null })
    return
  }
  must(await supabase.from('subcategories').delete().eq('id', s.id))
}

export async function adminSaveCollection(c: Collection): Promise<void> {
  if (!supabase) {
    const i = mock.collections.findIndex((x) => x.id === c.id)
    if (c.is_featured) mock.collections.forEach((x) => { x.is_featured = false })
    if (i >= 0) mock.collections[i] = c
    else mock.collections.push(c)
    return
  }
  const { product_ids, ...row } = c
  if (c.is_featured) must(await supabase.from('collections').update({ is_featured: false }).neq('id', c.id))
  must(await supabase.from('collections').upsert(row))
  must(await supabase.from('collection_products').delete().eq('collection_id', c.id))
  if (product_ids.length) {
    must(await supabase.from('collection_products').insert(product_ids.map((product_id, sort) => ({ collection_id: c.id, product_id, sort }))))
  }
}

export async function adminDeleteCollection(id: string): Promise<void> {
  if (!supabase) { mock.collections.splice(mock.collections.findIndex((c) => c.id === id), 1); return }
  must(await supabase.from('collections').delete().eq('id', id))
}

export async function adminSaveCombo(c: ComboType): Promise<void> {
  if (!supabase) {
    const i = mock.comboTypes.findIndex((x) => x.id === c.id)
    if (i >= 0) mock.comboTypes[i] = c
    else mock.comboTypes.push(c)
    return
  }
  must(await supabase.from('combo_types').upsert(c))
}

export async function adminDeleteCombo(id: string): Promise<void> {
  if (!supabase) { mock.comboTypes.splice(mock.comboTypes.findIndex((c) => c.id === id), 1); return }
  must(await supabase.from('combo_types').delete().eq('id', id))
}

/* ------------------------------------------------------------------ */
/* Admin · envíos, franjas y ajustes                                   */
/* ------------------------------------------------------------------ */

export async function adminSaveShippingRate(r: ShippingRate): Promise<void> {
  if (!supabase) {
    const i = mock.shippingRates.findIndex((x) => x.id === r.id)
    if (i >= 0) mock.shippingRates[i] = r
    else mock.shippingRates.push(r)
    return
  }
  must(await supabase.from('shipping_rates').upsert(r))
}

export async function adminDeleteShippingRate(id: string): Promise<void> {
  if (!supabase) { mock.shippingRates.splice(mock.shippingRates.findIndex((r) => r.id === id), 1); return }
  must(await supabase.from('shipping_rates').delete().eq('id', id))
}

export async function adminSaveSlot(s: DeliverySlot): Promise<void> {
  if (!supabase) {
    const i = mock.deliverySlots.findIndex((x) => x.id === s.id)
    if (i >= 0) mock.deliverySlots[i] = s
    else mock.deliverySlots.push(s)
    return
  }
  must(await supabase.from('delivery_slots').upsert(s))
}

export async function adminDeleteSlot(id: string): Promise<void> {
  if (!supabase) { mock.deliverySlots.splice(mock.deliverySlots.findIndex((s) => s.id === id), 1); return }
  must(await supabase.from('delivery_slots').delete().eq('id', id))
}

export async function adminSaveSettings(s: StoreSettings): Promise<void> {
  if (!supabase) { Object.assign(mock.settings, s); return }
  must(await supabase.from('store_settings').update(s).eq('id', 1))
}

/* ------------------------------------------------------------------ */
/* Admin · clientes y administradores                                  */
/* ------------------------------------------------------------------ */

export async function adminListCustomers(): Promise<Customer[]> {
  if (!supabase) {
    const db = demoDB()
    return db.users.filter((u) => !u.is_admin).map((u) => {
      const orders = db.orders.filter((o) => o.user_id === u.id && !['cancelado', 'pago_fallido', 'pendiente_pago'].includes(o.status))
      return {
        id: u.id, full_name: u.profile.full_name, phone: u.profile.phone, document: u.profile.document, city: u.profile.city,
        email: u.email, accepts_marketing: u.profile.accepts_marketing, created_at: u.created_at,
        orders_count: orders.length, total_spent: orders.reduce((s, o) => s + o.total, 0), last_order_at: orders[0]?.created_at ?? null,
      }
    })
  }
  return must(await supabase.rpc('list_customers')) as Customer[]
}

export async function adminListAdmins(): Promise<{ user_id: string; email: string }[]> {
  if (!supabase) return demoDB().users.filter((u) => u.is_admin).map((u) => ({ user_id: u.id, email: u.email }))
  return must(await supabase.rpc('list_admins')) as { user_id: string; email: string }[]
}

export async function adminGrantAdmin(email: string): Promise<void> {
  if (!supabase) {
    const u = demoDB().users.find((x) => x.email === email.trim().toLowerCase())
    if (!u) throw new Error('No hay una cuenta registrada con ese correo')
    saveDemo(() => { u.is_admin = true })
    return
  }
  must(await supabase.rpc('grant_admin', { p_email: email }))
}

export async function adminRevokeAdmin(userId: string): Promise<void> {
  if (!supabase) {
    if (demoSessionUser()?.id === userId) throw new Error('No puedes quitarte el acceso a ti mismo')
    saveDemo((db) => { const u = db.users.find((x) => x.id === userId); if (u) u.is_admin = false })
    return
  }
  must(await supabase.rpc('revoke_admin', { p_user: userId }))
}

/* ------------------------------------------------------------------ */
/* Modo demo: crear pedido                                             */
/* ------------------------------------------------------------------ */

function demoCreateOrder(payload: CheckoutPayload): CheckoutResult {
  const variants = mock.products.flatMap((p) => p.variants.map((v) => ({ v, p })))
  const lines = payload.items.map((it) => {
    const hit = variants.find((x) => x.v.id === it.variant_id)
    if (!hit) throw new Error('Un producto del carrito ya no existe.')
    if (hit.v.stock < it.qty) throw new Error(`No hay suficientes unidades de ${hit.p.name} talla ${hit.v.size}.`)
    return { ...it, p: hit.p, v: hit.v, unit_price: hit.p.price }
  })
  const comboDiscounts: Record<string, number> = {}
  payload.combos.forEach((c) => { comboDiscounts[c.ref] = mock.comboTypes.find((t) => t.slug === c.combo_slug)?.discount_pct ?? 0 })
  const rate = mock.shippingRates.find((r) => r.city === payload.delivery.city)
  const slot = mock.deliverySlots.find((s) => s.id === payload.delivery.slot_id)
  const price = priceOrder({
    lines, comboDiscounts, deliveryType: payload.delivery.type, shippingRate: rate?.price ?? 0,
    payMode: payload.pay_mode, paymentMethod: payload.payment_method, depositPct: mock.settings.deposit_pct,
  })
  const code = `IB-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
  const id = uid()
  const now = new Date().toISOString()
  const order: Order = {
    id, code, user_id: demoSessionUser()?.id ?? null,
    status: payload.payment_method === 'contraentrega' ? 'por_confirmar' : payload.pay_mode === 'abono' ? 'abonado' : 'pagado',
    customer_name: payload.customer.name, customer_phone: payload.customer.phone, customer_email: payload.customer.email.trim().toLowerCase(),
    customer_document: payload.customer.document, delivery_type: payload.delivery.type, city: payload.delivery.city,
    address: payload.delivery.address ?? null, delivery_date: payload.delivery.date,
    delivery_slot_label: payload.delivery.type === 'nacional' ? 'Despacho' : slot?.label ?? '',
    subtotal: price.subtotal, discount: price.discount, shipping: price.shipping, total: price.total,
    pay_mode: payload.pay_mode, payment_method: payload.payment_method, amount_due_now: price.dueNow, amount_paid: price.dueNow,
    carrier: null, tracking_number: null, notes: payload.notes ?? null, created_at: now, updated_at: now,
    items: lines.map((l, i) => ({
      id: `${id}-${i}`, order_id: id, product_id: l.p.id, variant_id: l.v.id, product_name: l.p.name,
      color_name: l.v.color_name, size: l.v.size, qty: l.qty, unit_price: l.unit_price, combo_ref: l.combo_ref ?? null,
    })),
  }
  saveDemo((db) => {
    demoMoveStock(lines.map((l) => [l.v.id, l.qty]), 'venta', code)
    db.orders.unshift(order)
  })
  return { code, checkout_url: null, amount_due_now: price.dueNow }
}

/* ------------------------------------------------------------------ */
/* Boletín                                                             */
/* ------------------------------------------------------------------ */

/** Guarda el correo para avisos de drops. Si ya estaba, cuenta como éxito. */
export async function subscribe(email: string): Promise<void> {
  const clean = email.trim().toLowerCase()
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean)) throw new Error('Escribe un correo válido.')
  if (!supabase) {
    try {
      const key = 'icone-subs'
      const list: string[] = JSON.parse(localStorage.getItem(key) ?? '[]')
      if (!list.includes(clean)) localStorage.setItem(key, JSON.stringify([...list, clean]))
    } catch { /* sin almacenamiento: igual respondemos bien en demo */ }
    return
  }
  const { error } = await supabase.from('subscribers').insert({ email: clean })
  if (error && error.code !== '23505') throw new Error('No pudimos guardar tu correo. Intenta de nuevo.')
}
