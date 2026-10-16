import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export interface CartLine {
  key: string
  variant_id: string
  qty: number
  /** líneas que pertenecen al mismo combo comparten ref */
  combo_ref: string | null
  combo_slug: string | null
}

interface CartState {
  lines: CartLine[]
  open: boolean
  setOpen: (v: boolean) => void
  add: (variant_id: string, qty?: number) => void
  addCombo: (combo_slug: string, variantIds: string[]) => void
  setQty: (key: string, qty: number) => void
  remove: (key: string) => void
  removeCombo: (ref: string) => void
  clear: () => void
}

const uid = () => Math.random().toString(36).slice(2, 10)

const safeStorage = createJSONStorage(() => {
  try {
    const t = '__ib'
    localStorage.setItem(t, t)
    localStorage.removeItem(t)
    return localStorage
  } catch {
    const mem = new Map<string, string>()
    return {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => void mem.set(k, v),
      removeItem: (k: string) => void mem.delete(k),
    }
  }
})

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      open: false,
      setOpen: (open) => set({ open }),
      add: (variant_id, qty = 1) =>
        set((s) => {
          const existing = s.lines.find((l) => l.variant_id === variant_id && !l.combo_ref)
          if (existing) {
            return { open: true, lines: s.lines.map((l) => (l === existing ? { ...l, qty: l.qty + qty } : l)) }
          }
          return { open: true, lines: [...s.lines, { key: uid(), variant_id, qty, combo_ref: null, combo_slug: null }] }
        }),
      addCombo: (combo_slug, variantIds) =>
        set((s) => {
          const ref = `cb-${uid()}`
          return {
            open: true,
            lines: [...s.lines, ...variantIds.map((variant_id) => ({ key: uid(), variant_id, qty: 1, combo_ref: ref, combo_slug }))],
          }
        }),
      setQty: (key, qty) => set((s) => ({ lines: s.lines.map((l) => (l.key === key ? { ...l, qty: Math.max(1, qty) } : l)) })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => l.key !== key) })),
      removeCombo: (ref) => set((s) => ({ lines: s.lines.filter((l) => l.combo_ref !== ref) })),
      clear: () => set({ lines: [] }),
    }),
    { name: 'icone-cart', storage: safeStorage, partialize: (s) => ({ lines: s.lines }) },
  ),
)

export const cartCount = (lines: CartLine[]) => lines.reduce((s, l) => s + l.qty, 0)
