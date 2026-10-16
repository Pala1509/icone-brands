// Crea un pedido con precios calculados en el servidor y devuelve el link de pago de Wompi.
import { adminClient, corsHeaders, env, fail, json, sha256Hex } from '../_shared/http.ts'
import { priceOrder } from '../_shared/pricing.ts'
import { sendOrderEmail } from '../_shared/email.ts'

interface Payload {
  customer: { name: string; phone: string; email: string; document: string }
  delivery: { type: 'domicilio' | 'nacional' | 'recogida'; city: string; address?: string; date: string; slot_id: string }
  items: { variant_id: string; qty: number; combo_ref?: string | null }[]
  combos: { ref: string; combo_slug: string }[]
  pay_mode: 'total' | 'abono'
  payment_method: 'wompi' | 'contraentrega'
  notes?: string
}

const str = (v: unknown, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function bogotaToday(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return fail('Método no permitido', 405)

  let p: Payload
  try {
    p = await req.json()
  } catch {
    return fail('Solicitud inválida')
  }

  // ---------- validación básica ----------
  const customer = {
    name: str(p.customer?.name, 120),
    phone: str(p.customer?.phone, 20).replace(/\D/g, ''),
    email: str(p.customer?.email, 160).toLowerCase(),
    document: str(p.customer?.document, 20).replace(/[^\dA-Za-z-]/g, ''),
  }
  if (customer.name.length < 3) return fail('Escribe tu nombre completo.')
  if (customer.phone.length < 10) return fail('Escribe un celular válido de 10 dígitos.')
  if (!EMAIL_RE.test(customer.email)) return fail('Escribe un correo válido.')
  if (customer.document.length < 5) return fail('Escribe tu número de documento.')

  const deliveryType = p.delivery?.type
  if (!['domicilio', 'nacional', 'recogida'].includes(deliveryType)) return fail('Elige el tipo de entrega.')
  if (!['total', 'abono'].includes(p.pay_mode)) return fail('Elige cuánto vas a pagar.')
  if (!['wompi', 'contraentrega'].includes(p.payment_method)) return fail('Elige el método de pago.')
  if (!Array.isArray(p.items) || p.items.length === 0 || p.items.length > 30) return fail('El carrito está vacío.')
  for (const it of p.items) {
    if (typeof it.variant_id !== 'string' || !Number.isInteger(it.qty) || it.qty < 1 || it.qty > 10) return fail('Cantidad inválida en el carrito.')
  }

  const date = str(p.delivery?.date, 10)
  const today = bogotaToday()
  const maxDate = new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date <= today || date > maxDate) return fail('Elige una fecha de entrega válida.')
  if (new Date(`${date}T12:00:00-05:00`).getUTCDay() === 0) return fail('No hacemos entregas los domingos.')

  const db = adminClient()

  // Si el cliente inició sesión, el pedido queda ligado a su cuenta
  let userId: string | null = null
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '')
  if (token && token !== Deno.env.get('SUPABASE_ANON_KEY')) {
    const { data } = await db.auth.getUser(token)
    userId = data.user?.id ?? null
  }

  // ---------- catálogo y ajustes ----------
  const variantIds = [...new Set(p.items.map((i) => i.variant_id))]
  const [{ data: variants, error: vErr }, { data: settings }, { data: rate }] = await Promise.all([
    db.from('product_variants')
      .select('id, color_name, size, stock, product:products!inner(id, name, price, active, category:categories!inner(slug))')
      .in('id', variantIds),
    db.from('store_settings').select('deposit_pct').eq('id', 1).single(),
    db.from('shipping_rates').select('city, price, allows_home_slot').eq('city', str(p.delivery?.city, 80)).maybeSingle(),
  ])
  if (vErr) return fail('No pudimos leer el catálogo.', 500)

  type V = { id: string; color_name: string; size: string; stock: number; product: { id: string; name: string; price: number; active: boolean; category: { slug: string } } }
  const byId = new Map((variants as unknown as V[]).map((v) => [v.id, v]))

  // stock total pedido por variante
  const wanted = new Map<string, number>()
  for (const it of p.items) wanted.set(it.variant_id, (wanted.get(it.variant_id) ?? 0) + it.qty)
  for (const [id, qty] of wanted) {
    const v = byId.get(id)
    if (!v || !v.product.active) return fail('Un producto del carrito ya no está disponible. Revisa tu carrito.')
    if (v.stock < qty) return fail(`Solo quedan ${v.stock} unidades de ${v.product.name} talla ${v.size}.`)
  }

  // ---------- entrega ----------
  if (!rate) return fail('Elige una ciudad de la lista.')
  if (deliveryType === 'domicilio' && !rate.allows_home_slot) return fail(`El domicilio con hora solo aplica en el área metropolitana. Para ${rate.city} elige envío nacional.`)
  if (deliveryType === 'recogida' && !rate.allows_home_slot) return fail('La recogida es en nuestro punto de Medellín.')
  const address = str(p.delivery?.address, 240)
  if (deliveryType !== 'recogida' && address.length < 6) return fail('Escribe la dirección de entrega.')

  let slot: { id: string; label: string } | null = null
  if (deliveryType !== 'nacional') {
    const { data: s } = await db.from('delivery_slots').select('id, label').eq('id', str(p.delivery?.slot_id, 40)).eq('active', true).maybeSingle()
    if (!s) return fail('Elige una franja horaria.')
    const { data: avail } = await db.rpc('slot_availability', { p_date: date })
    const left = (avail as { slot_id: string; remaining: number }[] | null)?.find((a) => a.slot_id === s.id)?.remaining ?? 0
    if (left <= 0) return fail('Esa franja ya está llena. Elige otra hora u otro día.')
    slot = s
  }

  // ---------- combos ----------
  const comboDiscounts: Record<string, number> = {}
  const combos = Array.isArray(p.combos) ? p.combos.slice(0, 10) : []
  if (combos.length) {
    const { data: types } = await db.from('combo_types').select('slug, discount_pct, slots').eq('active', true).in('slug', combos.map((c) => str(c.combo_slug, 60)))
    for (const c of combos) {
      const t = (types ?? []).find((x) => x.slug === c.combo_slug) as { discount_pct: number; slots: { categories: string[] }[] } | undefined
      const lines = p.items.filter((i) => i.combo_ref === c.ref)
      if (!t || lines.length !== t.slots.length || lines.some((l) => l.qty !== 1)) return fail('Uno de los combos del carrito no es válido. Vuelve a armarlo.')
      // cada prenda debe encajar en un espacio distinto del combo
      const free = t.slots.map((s) => s.categories)
      for (const l of lines) {
        const cat = byId.get(l.variant_id)!.product.category.slug
        const idx = free.findIndex((cats) => cats.includes(cat))
        if (idx === -1) return fail('Uno de los combos del carrito no es válido. Vuelve a armarlo.')
        free.splice(idx, 1)
      }
      comboDiscounts[c.ref] = Number(t.discount_pct)
    }
  }
  // líneas con combo_ref que no corresponde a ningún combo declarado: se cobran normal
  const validRefs = new Set(Object.keys(comboDiscounts))

  // ---------- precio ----------
  const lines = p.items.map((it) => {
    const v = byId.get(it.variant_id)!
    return { ...it, combo_ref: it.combo_ref && validRefs.has(it.combo_ref) ? it.combo_ref : null, unit_price: v.product.price, v }
  })
  if (p.payment_method === 'contraentrega' && deliveryType !== 'domicilio') return fail('El pago contraentrega solo aplica para domicilio en el área metropolitana.')
  const payMode = p.payment_method === 'contraentrega' ? 'total' : p.pay_mode
  const price = priceOrder({
    lines,
    comboDiscounts,
    deliveryType,
    shippingRate: rate.price,
    payMode,
    paymentMethod: p.payment_method,
    depositPct: settings?.deposit_pct ?? 50,
  })
  if (p.payment_method === 'wompi' && price.dueNow < 1500) return fail('El valor a pagar es muy bajo para procesarlo en línea.')

  // ---------- guardar ----------
  const isCOD = p.payment_method === 'contraentrega'
  const { data: order, error: oErr } = await db
    .from('orders')
    .insert({
      status: isCOD ? 'por_confirmar' : 'pendiente_pago',
      user_id: userId,
      customer_name: customer.name,
      customer_phone: customer.phone,
      customer_email: customer.email,
      customer_document: customer.document,
      delivery_type: deliveryType,
      city: rate.city,
      address: deliveryType === 'recogida' ? null : address,
      delivery_date: date,
      delivery_slot_id: slot?.id ?? null,
      delivery_slot_label: slot?.label ?? 'Despacho',
      subtotal: price.subtotal,
      discount: price.discount,
      shipping: price.shipping,
      total: price.total,
      pay_mode: payMode,
      payment_method: p.payment_method,
      amount_due_now: price.dueNow,
      notes: str(p.notes, 500) || null,
    })
    .select()
    .single()
  if (oErr || !order) return fail('No pudimos crear el pedido. Intenta de nuevo.', 500)

  const { error: iErr } = await db.from('order_items').insert(
    lines.map((l) => ({
      order_id: order.id,
      product_id: l.v.product.id,
      variant_id: l.v.id,
      product_name: l.v.product.name,
      color_name: l.v.color_name,
      size: l.v.size,
      qty: l.qty,
      unit_price: l.unit_price,
      combo_ref: l.combo_ref,
    })),
  )
  if (iErr) {
    await db.from('orders').delete().eq('id', order.id)
    return fail('No pudimos crear el pedido. Intenta de nuevo.', 500)
  }

  if (isCOD) {
    await db.rpc('commit_order_stock', { p_order: order.id })
    await sendOrderEmail(order).catch((e) => console.error(e))
    return json({ code: order.code, checkout_url: null, amount_due_now: 0 })
  }

  // ---------- Wompi Web Checkout ----------
  const reference = `${order.code}-${Date.now().toString(36).toUpperCase()}`
  const amountInCents = price.dueNow * 100
  const signature = await sha256Hex(`${reference}${amountInCents}COP${env('WOMPI_INTEGRITY_SECRET')}`)
  await db.from('orders').update({ wompi_reference: reference }).eq('id', order.id)

  const site = env('SITE_URL')
  const url = new URL('https://checkout.wompi.co/p/')
  url.searchParams.set('public-key', env('WOMPI_PUBLIC_KEY'))
  url.searchParams.set('currency', 'COP')
  url.searchParams.set('amount-in-cents', String(amountInCents))
  url.searchParams.set('reference', reference)
  url.searchParams.set('signature:integrity', signature)
  url.searchParams.set('redirect-url', `${site}/pedido/${order.code}?email=${encodeURIComponent(customer.email)}`)
  url.searchParams.set('customer-data:email', customer.email)
  url.searchParams.set('customer-data:full-name', customer.name)
  url.searchParams.set('customer-data:phone-number', customer.phone)
  url.searchParams.set('customer-data:phone-number-prefix', '+57')
  url.searchParams.set('customer-data:legal-id', customer.document)
  url.searchParams.set('customer-data:legal-id-type', 'CC')

  return json({ code: order.code, checkout_url: url.toString(), amount_due_now: price.dueNow })
})
