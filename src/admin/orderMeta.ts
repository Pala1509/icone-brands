import type { Order, OrderStatus } from '@/lib/types'
import { prettyDate } from '@/lib/format'

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pendiente_pago: 'Esperando pago',
  pago_fallido: 'Pago fallido',
  por_confirmar: 'Contraentrega',
  pagado: 'Pagado',
  abonado: 'Abonado',
  empacado: 'Empacado',
  despachado: 'Despachado',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
}

export const STATUS_TONE: Record<OrderStatus, string> = {
  pendiente_pago: 'bg-[#2a2a30] text-[#c4c4ca]',
  pago_fallido: 'bg-[#3a1416] text-[#ffb3b3]',
  por_confirmar: 'bg-[#3a2e10] text-[#f0d68a]',
  pagado: 'bg-[#123222] text-[#9fe0b8]',
  abonado: 'bg-[#10283a] text-[#9fcbe8]',
  empacado: 'bg-[#2a2440] text-[#c8b8f0]',
  despachado: 'bg-[#1c2a40] text-[#a8c4f0]',
  entregado: 'bg-silver text-ink',
  cancelado: 'bg-[#2a2a30] text-[#8a8a92] line-through',
}

/** Siguiente paso natural en el flujo de despacho */
export function nextStatus(o: Order): OrderStatus | null {
  switch (o.status) {
    case 'por_confirmar':
    case 'pagado':
    case 'abonado':
      return 'empacado'
    case 'empacado':
      return o.delivery_type === 'recogida' ? 'entregado' : 'despachado'
    case 'despachado':
      return 'entregado'
    default:
      return null
  }
}

export const NEXT_LABEL: Partial<Record<OrderStatus, string>> = {
  empacado: 'Marcar empacado',
  despachado: 'Marcar despachado',
  entregado: 'Marcar entregado',
}

/** Mensaje listo para mandar por WhatsApp según el estado */
export function whatsappMessage(o: Order): string {
  const first = o.customer_name.split(' ')[0]
  const when = `${prettyDate(o.delivery_date)}${o.delivery_type !== 'nacional' ? `, ${o.delivery_slot_label}` : ''}`
  const saldo = o.total - o.amount_paid
  const cobro = saldo > 0 ? ` Recuerda tener listos $${saldo.toLocaleString('es-CO')} para pagar al recibir.` : ''
  switch (o.status) {
    case 'por_confirmar':
      return `Hola ${first} 👋 Te escribimos de Icone Brands para confirmar tu pedido ${o.code}. La entrega quedó agendada para el ${when} en ${o.address ?? o.city}.${cobro} ¿Nos confirmas, por favor?`
    case 'pagado':
    case 'abonado':
      return `Hola ${first} 👋 ¡Gracias por tu compra en Icone Brands! Tu pedido ${o.code} está confirmado y agendado para el ${when}.`
    case 'empacado':
      return `Hola ${first}, tu pedido ${o.code} de Icone Brands ya está empacado ✅ ${o.delivery_type === 'recogida' ? `Puedes recogerlo el ${when}.` : `Sale el ${when}.`}${cobro}`
    case 'despachado':
      return `Hola ${first} 🚚 Tu pedido ${o.code} de Icone Brands va en camino.${o.tracking_number ? ` Guía ${o.carrier ?? ''} ${o.tracking_number}.` : ''}${cobro}`
    case 'entregado':
      return `Hola ${first}, gracias por comprar en Icone Brands 🖤 ¿Cómo te quedó todo? Nos encantaría ver tu foto, etiquétanos en Instagram.`
    default:
      return `Hola ${first}, te escribimos de Icone Brands sobre tu pedido ${o.code}.`
  }
}
