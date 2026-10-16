/**
 * Persistencia del MODO DEMO (sin Supabase): todo vive en el navegador.
 * Sirve para mostrar la tienda y el panel sin backend. No usar en producción.
 */
import type { InventoryMovement, Order, Profile, Purchase, Supplier } from './types'

export interface DemoUser {
  id: string
  email: string
  password: string
  is_admin: boolean
  created_at: string
  profile: Profile
}

interface DemoDB {
  users: DemoUser[]
  sessionUserId: string | null
  orders: Order[]
  suppliers: Supplier[]
  purchases: Purchase[]
  movements: InventoryMovement[]
}

const KEY = 'icone-demo-db'

export const DEMO_ADMIN = { email: 'admin@iconebrands.co', password: 'admin1234' }

const fresh = (): DemoDB => ({
  users: [
    {
      id: 'demo-admin',
      email: DEMO_ADMIN.email,
      password: DEMO_ADMIN.password,
      is_admin: true,
      created_at: new Date().toISOString(),
      profile: { id: 'demo-admin', full_name: 'Administrador Icone', phone: '', document: '', city: 'Medellín', address: '', accepts_marketing: false },
    },
  ],
  sessionUserId: null,
  orders: [],
  suppliers: [{ id: 'sup-1', name: 'Proveedor Turquía', contact: '[CONTACTO]', phone: '', notes: '' }],
  purchases: [],
  movements: [],
})

let cache: DemoDB | null = null

export function demoDB(): DemoDB {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(KEY)
    cache = raw ? { ...fresh(), ...(JSON.parse(raw) as Partial<DemoDB>) } : fresh()
  } catch {
    cache = fresh()
  }
  return cache!
}

export function saveDemo(mut?: (db: DemoDB) => void) {
  const db = demoDB()
  mut?.(db)
  try {
    localStorage.setItem(KEY, JSON.stringify(db))
  } catch {
    /* almacenamiento bloqueado: queda en memoria */
  }
}

export const demoSessionUser = (): DemoUser | null => {
  const db = demoDB()
  return db.users.find((u) => u.id === db.sessionUserId) ?? null
}

let movementId = Date.now()
export const nextMovementId = () => ++movementId
