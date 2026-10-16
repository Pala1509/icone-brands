// Recibe los eventos de Wompi (transaction.updated) y confirma o rechaza el pago del pedido.
// Configurar en Wompi > Desarrolladores > URL de eventos:
//   https://<proyecto>.supabase.co/functions/v1/wompi-webhook
// Esta función se despliega con --no-verify-jwt (Wompi no manda token de Supabase).
import { adminClient, env, sha256Hex } from '../_shared/http.ts'
import { sendOrderEmail } from '../_shared/email.ts'

const ok = () => new Response('ok', { status: 200 })

function pick(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((o, k) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined), obj)
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return ok()

  let event: {
    event: string
    data: { transaction: { id: string; status: string; reference: string; amount_in_cents: number } }
    signature: { properties: string[]; checksum: string }
    timestamp: number
  }
  try {
    event = await req.json()
  } catch {
    return ok()
  }

  // ---------- verificar firma ----------
  const props = event?.signature?.properties ?? []
  const concatenated = props.map((p) => String(pick(event.data, p) ?? '')).join('')
  const expected = await sha256Hex(`${concatenated}${event.timestamp}${env('WOMPI_EVENTS_SECRET')}`)
  const received = (req.headers.get('x-event-checksum') ?? event?.signature?.checksum ?? '').toLowerCase()
  if (!received || expected !== received) {
    console.warn('Wompi: firma inválida, evento ignorado')
    return ok()
  }
  if (event.event !== 'transaction.updated') return ok()

  const tx = event.data.transaction
  const db = adminClient()
  const { data: order } = await db.from('orders').select('*').eq('wompi_reference', tx.reference).maybeSingle()
  if (!order) {
    console.warn('Wompi: referencia sin pedido', tx.reference)
    return ok()
  }

  // Ya procesado (Wompi reintenta): no repetir
  if (order.wompi_transaction_id === tx.id && order.status !== 'pendiente_pago') return ok()

  if (tx.status === 'APPROVED') {
    if (tx.amount_in_cents !== order.amount_due_now * 100) {
      console.error('Wompi: monto no coincide', tx.reference, tx.amount_in_cents, order.amount_due_now)
      await db.from('orders').update({ wompi_transaction_id: tx.id, notes: `${order.notes ?? ''}\n[REVISAR] Monto pagado distinto al esperado.`.trim() }).eq('id', order.id)
      return ok()
    }
    const status = order.pay_mode === 'abono' ? 'abonado' : 'pagado'
    const { data: updated } = await db
      .from('orders')
      .update({ status, amount_paid: order.amount_due_now, wompi_transaction_id: tx.id })
      .eq('id', order.id)
      .in('status', ['pendiente_pago', 'pago_fallido'])
      .select()
      .maybeSingle()
    if (updated) {
      await db.rpc('commit_order_stock', { p_order: order.id })
      await sendOrderEmail(updated).catch((e) => console.error(e))
    }
  } else if (['DECLINED', 'VOIDED', 'ERROR'].includes(tx.status)) {
    await db.from('orders').update({ status: 'pago_fallido', wompi_transaction_id: tx.id }).eq('id', order.id).eq('status', 'pendiente_pago')
  }

  return ok()
})
