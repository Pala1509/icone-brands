import { create } from 'zustand'
import { loadCatalog, type Catalog } from '@/lib/api'
import type { Category, Product, Variant } from '@/lib/types'

interface CatalogState extends Partial<Catalog> {
  status: 'idle' | 'loading' | 'ready' | 'error'
  error: string | null
  load: (force?: boolean) => Promise<void>
}

export const useCatalog = create<CatalogState>((set, get) => ({
  status: 'idle',
  error: null,
  load: async (force = false) => {
    if (!force && (get().status === 'loading' || get().status === 'ready')) return
    set({ status: 'loading', error: null })
    try {
      const data = await loadCatalog()
      set({ ...data, status: 'ready' })
    } catch (e) {
      set({ status: 'error', error: e instanceof Error ? e.message : 'No se pudo cargar el catálogo' })
    }
  },
}))

/* Selectores puros sobre el catálogo cargado */

export const categoryOf = (c: Category[] | undefined, p: Product) => c?.find((x) => x.id === p.category_id)

export const productBySlug = (ps: Product[] | undefined, slug: string) => ps?.find((p) => p.slug === slug)

export function findVariant(ps: Product[] | undefined, variantId: string): { product: Product; variant: Variant } | null {
  if (!ps) return null
  for (const product of ps) {
    const variant = product.variants.find((v) => v.id === variantId)
    if (variant) return { product, variant }
  }
  return null
}

export const colorsOf = (p: Product) => {
  const seen = new Map<string, string>()
  p.variants.forEach((v) => { if (!seen.has(v.color_name)) seen.set(v.color_name, v.color_hex) })
  return [...seen.entries()].map(([name, hex]) => ({ name, hex }))
}

export const totalStock = (p: Product) => p.variants.reduce((s, v) => s + v.stock, 0)
