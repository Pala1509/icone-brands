import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Minus, Plus, Trash2, X } from 'lucide-react'
import { useCart, type CartLine } from '@/store/cart'
import { findVariant, useCatalog } from '@/store/catalog'
import { money } from '@/lib/format'
import { ProductImage } from './ProductArt'
import type { Category, ComboType, Product, Variant } from '@/lib/types'

export interface ResolvedLine extends CartLine {
  product: Product
  variant: Variant
  category?: Category
}

/** Une el carrito con el catálogo cargado; descarta líneas cuyo producto ya no existe. */
export function useResolvedCart() {
  const lines = useCart((s) => s.lines)
  const { products, categories, comboTypes } = useCatalog()
  const resolved: ResolvedLine[] = []
  for (const l of lines) {
    const hit = findVariant(products, l.variant_id)
    if (hit) resolved.push({ ...l, ...hit, category: categories?.find((c) => c.id === hit.product.category_id) })
  }
  const groups = new Map<string, { combo?: ComboType; lines: ResolvedLine[] }>()
  const singles: ResolvedLine[] = []
  for (const l of resolved) {
    if (l.combo_ref) {
      const g = groups.get(l.combo_ref) ?? { combo: comboTypes?.find((c) => c.slug === l.combo_slug), lines: [] }
      g.lines.push(l)
      groups.set(l.combo_ref, g)
    } else singles.push(l)
  }
  const comboDiscounts: Record<string, number> = {}
  groups.forEach((g, ref) => { comboDiscounts[ref] = g.combo?.discount_pct ?? 0 })
  return { resolved, singles, groups, comboDiscounts }
}

function LineRow({ l, editable }: { l: ResolvedLine; editable: boolean }) {
  const { setQty, remove } = useCart()
  return (
    <div className="flex gap-3">
      <div className="flex h-[84px] w-[70px] shrink-0 items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#34343a_0%,#151517_72%)] text-[#8a8a92]">
        <ProductImage src={l.product.images[0]} kind={l.category?.kind ?? 'tee'} alt="" artClass="w-4/5" />
      </div>
      <div className="flex flex-1 flex-col gap-1 text-[14px]">
        <strong className="uppercase leading-tight">{l.product.name}</strong>
        <span className="text-[13px] text-muted">{l.variant.color_name} · Talla {l.variant.size}</span>
        <div className="mt-auto flex items-center justify-between">
          {editable ? (
            <div className="flex items-center border border-line-2">
              <button aria-label="Quitar una" className="flex h-9 w-9 items-center justify-center" onClick={() => setQty(l.key, l.qty - 1)}><Minus size={14} /></button>
              <span className="w-7 text-center font-bold">{l.qty}</span>
              <button aria-label="Agregar una" className="flex h-9 w-9 items-center justify-center" onClick={() => setQty(l.key, l.qty + 1)}><Plus size={14} /></button>
            </div>
          ) : <span className="text-[13px] text-muted">x{l.qty}</span>}
          <span className="font-bold">{money(l.product.price * l.qty)}</span>
        </div>
      </div>
      {editable && (
        <button aria-label={`Eliminar ${l.product.name}`} className="flex h-9 w-9 items-center justify-center text-muted hover:text-white" onClick={() => remove(l.key)}><Trash2 size={16} /></button>
      )}
    </div>
  )
}

export function CartDrawer() {
  const { open, setOpen, removeCombo } = useCart()
  const { singles, groups, resolved, comboDiscounts } = useResolvedCart()
  const navigate = useNavigate()
  const subtotal = resolved.reduce((s, l) => s + l.product.price * l.qty, 0)
  let discount = 0
  groups.forEach((g, ref) => {
    const amt = g.lines.reduce((s, l) => s + l.product.price * l.qty, 0)
    discount += Math.round((amt * (comboDiscounts[ref] ?? 0)) / 100 / 100) * 100
  })

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [open, setOpen])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Carrito">
      <button aria-label="Cerrar carrito" className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col bg-[#0e0e10] text-silver">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-[28px] uppercase">Tu carrito</h2>
          <button aria-label="Cerrar carrito" className="flex h-11 w-11 items-center justify-center" onClick={() => setOpen(false)}><X size={22} /></button>
        </div>
        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
          {resolved.length === 0 && (
            <div className="flex flex-col items-center gap-4 py-16 text-center text-muted">
              <span>Tu carrito está vacío.</span>
              <Link to="/tienda" onClick={() => setOpen(false)} className="font-bold text-silver underline">Ir a la tienda</Link>
            </div>
          )}
          {[...groups.entries()].map(([ref, g]) => (
            <div key={ref} className="flex flex-col gap-3 border border-line-2 p-3">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-extrabold tracking-[0.12em]">COMBO · {g.combo?.name ?? ''} <span className="ml-1 bg-chrome px-1.5 py-0.5">-{g.combo?.discount_pct ?? 0}%</span></span>
                <button className="text-[12px] text-muted underline" onClick={() => removeCombo(ref)}>Quitar combo</button>
              </div>
              {g.lines.map((l) => <LineRow key={l.key} l={l} editable={false} />)}
            </div>
          ))}
          {singles.map((l) => <LineRow key={l.key} l={l} editable />)}
        </div>
        {resolved.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-line px-5 py-5 text-[14px]">
            <div className="flex justify-between text-[#c4c4ca]"><span>Subtotal</span><span>{money(subtotal)}</span></div>
            {discount > 0 && <div className="flex justify-between text-[#c4c4ca]"><span>Descuento combos</span><span>-{money(discount)}</span></div>}
            <div className="flex justify-between text-[18px] font-extrabold"><span>Total sin envío</span><span className="text-chrome">{money(subtotal - discount)}</span></div>
            <button
              className="mt-1 flex h-14 items-center justify-center bg-chrome text-[15px] font-extrabold tracking-[0.08em]"
              onClick={() => { setOpen(false); navigate('/checkout') }}
            >
              PAGAR Y AGENDAR ENTREGA
            </button>
          </div>
        )}
      </aside>
    </div>
  )
}
