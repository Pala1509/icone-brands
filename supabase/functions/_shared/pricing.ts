/**
 * Reglas de precio. La misma lógica vive en supabase/functions/_shared/pricing.ts,
 * que es la que manda al momento de cobrar: el navegador solo la usa para mostrar.
 */
import type { DeliveryType, PayMode, PaymentMethod } from './types.ts'

export interface PricedLine {
  unit_price: number
  qty: number
  combo_ref?: string | null
}

export interface PriceInput {
  lines: PricedLine[]
  /** combo_ref -> % de descuento */
  comboDiscounts: Record<string, number>
  deliveryType: DeliveryType
  shippingRate: number
  payMode: PayMode
  paymentMethod: PaymentMethod
  depositPct: number
}

export interface PriceBreakdown {
  subtotal: number
  discount: number
  shipping: number
  total: number
  dueNow: number
}

const round100 = (n: number) => Math.round(n / 100) * 100

export function priceOrder(i: PriceInput): PriceBreakdown {
  const subtotal = i.lines.reduce((s, l) => s + l.unit_price * l.qty, 0)
  const byCombo: Record<string, number> = {}
  for (const l of i.lines) {
    if (l.combo_ref) byCombo[l.combo_ref] = (byCombo[l.combo_ref] ?? 0) + l.unit_price * l.qty
  }
  let discount = 0
  for (const [ref, amount] of Object.entries(byCombo)) {
    discount += round100((amount * (i.comboDiscounts[ref] ?? 0)) / 100)
  }
  const shipping = i.deliveryType === 'recogida' ? 0 : i.shippingRate
  const total = subtotal - discount + shipping
  let dueNow = total
  if (i.paymentMethod === 'contraentrega') dueNow = 0
  else if (i.payMode === 'abono') dueNow = round100((total * i.depositPct) / 100)
  return { subtotal, discount, shipping, total, dueNow }
}
