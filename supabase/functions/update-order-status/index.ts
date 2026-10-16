// El admin cambia el estado de un pedido (y guía de envío). Ajusta inventario y avisa al cliente por correo.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { adminClient, corsHeaders, fail, json } from '../_shared/http.ts'
import { sendOrderEmail } from '../_shared/email.ts'

const ALLOWED = ['por_confirmar', 'pagado', 'abonado', 'empacado', 'despachado', 'entregado', 'cancelado']

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return fail('Método no permitido', 405)

  // ---------- ¿es admin? ----------
  const authHeader = req.headers.get('Authorization') ?? ''
  const userClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false },
  })
  const { data: isAdmin } = await userClient.rpc('is_admin')
  if (!isAdmin) return fail('No autorizado', 401)

  const body = await req.json().catch(() => ({}))
  const id = String(body.id ?? '')
  const db = adminClient()
  const { data: order } = await db.from('orders').select('*').eq('id', id).maybeSingle()
  if (!order) return fail('Pedido no encontrado', 404)

  const patch: Record<string, unknown> = {}
  if ('carrier' in body) patch.carrier = body.carrier ? String(body.carrier).slice(0, 60) : null
  if ('tracking_number' in body) patch.tracking_number = body.tracking_number ? String(body.tracking_number).slice(0, 60) : null
  if ('notes' in body) patch.notes = body.notes ? String(body.notes).slice(0, 1000) : null

  const newStatus = body.status as string | undefined
  const statusChanged = newStatus && newStatus !== order.status
  if (statusChanged) {
    if (!ALLOWED.includes(newStatus)) return fail('Estado inválido')
    patch.status = newStatus
    // contraentrega entregada = pagada completa
    if (newStatus === 'entregado') patch.amount_paid = order.total
  }

  const { data: updated, error } = await db.from('orders').update(patch).eq('id', id).select().single()
  if (error) return fail(error.message, 500)

  if (statusChanged) {
    if (newStatus === 'cancelado') await db.rpc('release_order_stock', { p_order: id })
    else await db.rpc('commit_order_stock', { p_order: id })
    if (body.notify !== false) await sendOrderEmail(updated).catch((e) => console.error(e))
  }

  return json({ order: updated })
})
