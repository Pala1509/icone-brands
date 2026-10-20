export type Gender = 'hombre' | 'mujer' | 'unisex'
export type ProductKind = 'shoe' | 'set' | 'hoodie' | 'tee' | 'pants' | 'acc'
export type ProductTag = 'nuevo' | 'top' | 'ultimos' | 'oferta'

export interface Subcategory {
  id: string
  category_id: string
  slug: string
  name: string
  sort: number
}

export interface Category {
  id: string
  slug: string
  name: string
  kind: ProductKind
  sort: number
  size_type: 'shoe' | 'apparel' | 'one'
  /** Foto de la tarjeta en el inicio (opcional) */
  image?: string | null
  /** Video de fondo en el encabezado de la tienda (opcional) */
  video?: string | null
  subcategories: Subcategory[]
}

export interface Variant {
  id: string
  product_id: string
  color_name: string
  color_hex: string
  size: string
  stock: number
  sku: string | null
}

export interface Product {
  id: string
  slug: string
  name: string
  description: string
  material: string | null
  category_id: string
  subcategory_id: string | null
  gender: Gender
  price: number
  compare_at_price: number | null
  tags: ProductTag[]
  best_rank: number | null
  is_drop: boolean
  drop_headline: string | null
  images: string[]
  cost?: number | null
  active: boolean
  created_at: string
  variants: Variant[]
}

export interface Collection {
  id: string
  slug: string
  name: string
  note: string | null
  description: string | null
  cover_image: string | null
  theme: 'dark' | 'light' | 'red' | 'steel'
  is_featured: boolean
  sort: number
  product_ids: string[]
}

export interface ComboSlot {
  label: string
  /** category slugs allowed in this slot */
  categories: string[]
}

export interface ComboType {
  id: string
  slug: string
  name: string
  description: string
  discount_pct: number
  slots: ComboSlot[]
  active: boolean
  sort: number
}

export interface ShippingRate {
  id: string
  city: string
  department: string
  price: number
  eta_label: string
  allows_home_slot: boolean
}

export interface DeliverySlot {
  id: string
  label: string
  start_time: string
  end_time: string
  capacity: number
  active: boolean
}

export type DeliveryType = 'domicilio' | 'nacional' | 'recogida'
export type PayMode = 'total' | 'abono'
export type PaymentMethod = 'wompi' | 'contraentrega'

export type OrderStatus =
  | 'pendiente_pago'
  | 'por_confirmar'
  | 'pagado'
  | 'abonado'
  | 'empacado'
  | 'despachado'
  | 'entregado'
  | 'cancelado'
  | 'pago_fallido'

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  variant_id: string
  product_name: string
  color_name: string
  size: string
  qty: number
  unit_price: number
  combo_ref: string | null
}

export interface Order {
  id: string
  code: string
  user_id?: string | null
  status: OrderStatus
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_document: string
  delivery_type: DeliveryType
  city: string
  address: string | null
  delivery_date: string
  delivery_slot_label: string
  subtotal: number
  discount: number
  shipping: number
  total: number
  pay_mode: PayMode
  payment_method: PaymentMethod
  amount_due_now: number
  amount_paid: number
  carrier: string | null
  tracking_number: string | null
  notes: string | null
  created_at: string
  updated_at: string
  items: OrderItem[]
  events?: { status: OrderStatus; created_at: string }[]
}

export interface StoreSettings {
  whatsapp: string
  instagram: string
  pickup_address: string
  pickup_hours: string
  deposit_pct: number
  returns_policy: string
  /** Portada del inicio */
  hero_image: string | null
  hero_kicker: string
  /** Dos líneas separadas por |; la segunda sale cromada */
  hero_title: string
  hero_subtitle: string
  /** Video del encabezado de la tienda cuando no hay categoría elegida */
  shop_video: string | null
}

/** What the browser sends to create-order. Prices are recomputed server-side. */
export interface CheckoutPayload {
  customer: { name: string; phone: string; email: string; document: string }
  delivery: {
    type: DeliveryType
    city: string
    address?: string
    date: string
    slot_id: string
  }
  items: { variant_id: string; qty: number; combo_ref?: string | null }[]
  combos: { ref: string; combo_slug: string }[]
  pay_mode: PayMode
  payment_method: PaymentMethod
  notes?: string
}

export interface CheckoutResult {
  code: string
  checkout_url: string | null
  amount_due_now: number
}

export interface Profile {
  id: string
  full_name: string
  phone: string
  document: string
  city: string
  address: string
  accepts_marketing: boolean
}

export interface Supplier {
  id: string
  name: string
  contact: string
  phone: string
  notes: string
}

export interface PurchaseItem {
  id: string
  purchase_id: string
  variant_id: string
  qty: number
  unit_cost: number
}

export interface Purchase {
  id: string
  code: string
  supplier_id: string | null
  status: 'borrador' | 'recibida' | 'anulada'
  invoice_ref: string | null
  notes: string | null
  total_cost: number
  ordered_at: string
  received_at: string | null
  created_at: string
  items: PurchaseItem[]
}

export interface InventoryMovement {
  id: number
  variant_id: string
  delta: number
  reason: 'venta' | 'devolucion' | 'compra' | 'ajuste'
  ref: string | null
  note: string | null
  created_at: string
}

export interface Customer {
  id: string
  full_name: string
  phone: string
  document: string
  city: string
  email: string
  accepts_marketing: boolean
  created_at: string
  orders_count: number
  total_spent: number
  last_order_at: string | null
}
