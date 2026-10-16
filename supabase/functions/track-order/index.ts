// Consulta pública del estado de un pedido: requiere código + correo del comprador.
import { adminClient, corsHeaders, fail, json } from '../_shared/http.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return fail('Método no permitido', 405)

  const body = await req.json().catch(() => ({}))
  const code = String(body.code ?? '').trim().toUpperCase().slice(0, 20)
  const email = String(body.email ?? '').trim().toLowerCase().slice(0, 160)
  if (!code || !email) return fail('Escribe el código del pedido y tu correo.')

  const db = adminClient()
  const { data: order } = await db
    .from('orders')
    .select(
      'id, code, status, customer_name, customer_email, delivery_type, city, address, delivery_date, delivery_slot_label, subtotal, discount, shipping, total, pay_mode, payment_method, amount_due_now, amount_paid, carrier, tracking_number, created_at, updated_at, items:order_items(id, product_name, color_name, size, qty, unit_price, combo_ref), events:order_events(status, created_at)',
    )
    .eq('code', code)
    .eq('customer_email', email)
    .maybeSingle()

  if (!order) return json({ order: null })
  // No devolvemos teléfono ni documento
  return json({ order: { ...order, customer_phone: '', customer_document: '', notes: null } })
})
