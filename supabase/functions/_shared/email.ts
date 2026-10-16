/**
 * Correos al cliente vía Resend (https://resend.com).
 * Si RESEND_API_KEY no está configurada, no se envía nada y el pedido sigue su curso.
 */

interface OrderLike {
  code: string
  status: string
  customer_name: string
  customer_email: string
  delivery_type: string
  city: string
  address: string | null
  delivery_date: string
  delivery_slot_label: string
  total: number
  amount_paid: number
  carrier: string | null
  tracking_number: string | null
}

const money = (n: number) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n)

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

const COPY: Record<string, { subject: string; title: string; body: string }> = {
  pagado: { subject: 'Recibimos tu pago', title: '¡Pedido confirmado!', body: 'Recibimos tu pago. Ya estamos preparando tu pedido.' },
  abonado: { subject: 'Recibimos tu abono', title: '¡Pedido apartado!', body: 'Recibimos tu abono. El saldo lo pagas al recibir.' },
  por_confirmar: { subject: 'Recibimos tu pedido', title: '¡Pedido recibido!', body: 'Pagas al recibir. Te escribimos para confirmar la entrega.' },
  empacado: { subject: 'Tu pedido está empacado', title: 'Pedido empacado', body: 'Tu pedido ya está empacado y listo para salir.' },
  despachado: { subject: 'Tu pedido va en camino', title: '¡Va en camino!', body: 'Tu pedido salió hacia ti.' },
  entregado: { subject: 'Pedido entregado', title: '¡Entregado!', body: 'Gracias por comprar en Icone Brands. Disfrútalo.' },
  cancelado: { subject: 'Pedido cancelado', title: 'Pedido cancelado', body: 'Tu pedido fue cancelado. Si tienes dudas, escríbenos por WhatsApp.' },
}

export async function sendOrderEmail(order: OrderLike): Promise<void> {
  const key = Deno.env.get('RESEND_API_KEY')
  const from = Deno.env.get('EMAIL_FROM') ?? 'Icone Brands <pedidos@iconebrands.co>'
  const site = Deno.env.get('SITE_URL') ?? ''
  const copy = COPY[order.status]
  if (!key || !copy) return

  const trackUrl = `${site}/pedido/${encodeURIComponent(order.code)}?email=${encodeURIComponent(order.customer_email)}`
  const entrega =
    order.delivery_type === 'recogida'
      ? 'Recoges en nuestro punto'
      : order.delivery_type === 'nacional'
        ? `Envío nacional a ${esc(order.city)}`
        : `Domicilio en ${esc(order.city)}${order.address ? ` · ${esc(order.address)}` : ''}`
  const guia = order.tracking_number
    ? `<p style="margin:0 0 8px">Guía: <strong>${esc(order.carrier ?? '')} ${esc(order.tracking_number)}</strong></p>`
    : ''

  const html = `<!doctype html><html><body style="margin:0;background:#0A0A0B;font-family:Arial,sans-serif;color:#EDEDF0">
  <div style="max-width:520px;margin:0 auto;padding:32px 24px">
    <div style="font-family:Georgia,serif;font-size:26px;letter-spacing:2px;font-weight:bold">ICONE <span style="font-size:12px;letter-spacing:6px">BRANDS</span></div>
    <h1 style="font-size:28px;margin:28px 0 8px;text-transform:uppercase">${copy.title}</h1>
    <p style="margin:0 0 20px;color:#C4C4CA">Hola ${esc(order.customer_name.split(' ')[0])}, ${copy.body}</p>
    <div style="border:1px solid #2A2A30;padding:16px;margin-bottom:20px">
      <p style="margin:0 0 8px">Pedido <strong>${esc(order.code)}</strong></p>
      <p style="margin:0 0 8px">${entrega}</p>
      <p style="margin:0 0 8px">Entrega: <strong>${esc(order.delivery_date)} · ${esc(order.delivery_slot_label)}</strong></p>
      ${guia}
      <p style="margin:0">Total ${money(order.total)} · Pagado ${money(order.amount_paid)}</p>
    </div>
    <a href="${trackUrl}" style="display:inline-block;background:#EDEDF0;color:#0A0A0B;padding:14px 22px;font-weight:bold;text-decoration:none;letter-spacing:1px">VER MI PEDIDO</a>
  </div></body></html>`

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [order.customer_email], subject: `${copy.subject} · ${order.code}`, html }),
  })
  if (!res.ok) console.error('Resend error', res.status, await res.text())
}
