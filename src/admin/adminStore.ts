import { create } from 'zustand'
import { loadCatalog, type Catalog } from '@/lib/api'
import { useCatalog } from '@/store/catalog'

/** Catálogo completo para el panel (incluye ocultos e inactivos). */
interface AdminCatalogState {
  data: Catalog | null
  error: string | null
  load: () => Promise<void>
}

export const useAdminCatalog = create<AdminCatalogState>((set) => ({
  data: null,
  error: null,
  load: async () => {
    try {
      set({ data: await loadCatalog({ includeInactive: true }), error: null })
      // la tienda vuelve a leer el catálogo la próxima vez
      useCatalog.setState({ status: 'idle' })
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'No se pudo cargar el catálogo' })
    }
  },
}))

export const variantLabel = (cat: Catalog, variantId: string) => {
  for (const p of cat.products) {
    const v = p.variants.find((x) => x.id === variantId)
    if (v) return { product: p, variant: v, label: `${p.name} · ${v.color_name} · ${v.size}` }
  }
  return null
}
