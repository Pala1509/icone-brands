import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingCart, X } from 'lucide-react'
import type { Category, Product } from '@/lib/types'
import { money } from '@/lib/format'
import { colorsOf } from '@/store/catalog'
import { useCart } from '@/store/cart'
import { ProductImage } from './ProductArt'

const TAG_LABEL: Record<string, string> = { nuevo: 'NUEVO', top: 'TOP', ultimos: 'ÚLTIMOS', oferta: 'OFERTA' }

/** compact: tarjeta de vitrina (inicio) sin botón de carrito */
export function ProductCard({ product, category, badge, compact = false }: { product: Product; category?: Category; badge?: string; compact?: boolean }) {
  const add = useCart((s) => s.add)
  const [picking, setPicking] = useState(false)
  const colors = colorsOf(product)
  const [color, setColor] = useState(colors[0]?.name)
  const sizes = product.variants.filter((v) => v.color_name === color)
  const tag = badge ?? (product.tags[0] ? TAG_LABEL[product.tags[0]] : undefined)
  const soldOut = product.variants.every((v) => v.stock <= 0)
  const sub = category?.subcategories.find((s) => s.id === product.subcategory_id)

  return (
    <div className="group flex flex-col gap-2.5 text-ink transition hover:-translate-y-1">
      <Link
        to={`/producto/${product.slug}`}
        className={`relative flex aspect-[4/5] items-center justify-center overflow-hidden text-[#6a6a70] ${compact ? 'bg-[#efefed]' : 'bg-gradient-to-b from-paper-2 to-paper-3'}`}
      >
        <ProductImage src={product.images[0]} kind={category?.kind ?? 'tee'} alt={product.name} artClass={category?.kind === 'shoe' || category?.kind === 'set' ? 'w-3/4' : 'w-1/2'} />
        {tag && (
          <>
            <span aria-hidden className="absolute left-0 top-0 h-0 w-0 border-r-[74px] border-t-[74px] border-r-transparent border-t-ink" />
            <span className="absolute left-[2px] top-[15px] -rotate-45 text-[10px] font-extrabold tracking-[0.04em] text-silver">{tag}</span>
          </>
        )}
        {soldOut && <span className="absolute bottom-3 left-3 bg-ink px-2.5 py-1 text-[11px] font-extrabold tracking-[0.1em] text-silver">AGOTADO</span>}
      </Link>
      <div className="flex flex-col gap-1 px-0.5">
        {sub && <span className="text-[11px] font-extrabold tracking-[0.12em] text-[#5a5a60] uppercase">{sub.name}</span>}
        <Link to={`/producto/${product.slug}`} className={`${compact ? 'text-[13px]' : 'text-[15px]'} font-extrabold uppercase hover:text-[#3a3a42]`}>{product.name}</Link>
        <span className="flex items-baseline gap-2">
          <span className="text-[15px] font-extrabold">{money(product.price)}</span>
          {product.compare_at_price && <span className="text-[13px] text-[#6a6a70] line-through">{money(product.compare_at_price)}</span>}
        </span>
        {colors.length > 1 && (
          <div className="mt-1 flex gap-1.5" aria-label="Colores disponibles">
            {colors.map((c) => (
              <span key={c.name} title={c.name} className="h-3.5 w-3.5 rounded-full border border-[#8a8a90]" style={{ background: c.hex }} />
            ))}
          </div>
        )}
      </div>

      {compact ? null : picking ? (
        <div className="flex flex-col gap-2 border-2 border-ink bg-white p-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold tracking-[0.12em]">ELIGE TALLA</span>
            <button aria-label="Cerrar" className="flex h-8 w-8 items-center justify-center" onClick={() => setPicking(false)}><X size={16} /></button>
          </div>
          {colors.length > 1 && (
            <div className="flex flex-wrap gap-1.5">
              {colors.map((c) => (
                <button key={c.name} onClick={() => setColor(c.name)} className={`h-9 px-2.5 text-[12px] font-bold ${color === c.name ? 'bg-ink text-silver' : 'border border-ink'}`}>{c.name}</button>
              ))}
            </div>
          )}
          <div className="grid grid-cols-4 gap-1.5">
            {sizes.map((v) => (
              <button
                key={v.id}
                disabled={v.stock <= 0}
                onClick={() => { add(v.id); setPicking(false) }}
                className="h-10 border border-ink text-[13px] font-extrabold hover:bg-ink hover:text-silver disabled:border-[#c9c9c6] disabled:text-[#a3a3aa] disabled:line-through"
              >
                {v.size}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <button
          disabled={soldOut}
          onClick={() => setPicking(true)}
          className="flex h-11 items-center justify-between bg-ink px-4 text-[12px] font-extrabold tracking-[0.1em] text-silver disabled:opacity-40"
        >
          {soldOut ? 'AGOTADO' : <>AGREGAR<span className="hidden sm:inline">&nbsp;AL CARRITO</span></>} <ShoppingCart size={18} aria-hidden />
        </button>
      )}
    </div>
  )
}
