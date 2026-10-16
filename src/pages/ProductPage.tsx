import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CalendarDays, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react'
import { colorsOf, productBySlug, useCatalog } from '@/store/catalog'
import { useCart } from '@/store/cart'
import { money } from '@/lib/format'
import { ProductArt } from '@/components/ProductArt'
import { ProductCard } from '@/components/ProductCard'
import { Sticker } from '@/components/ui'
import NotFound from './NotFound'

export default function ProductPage() {
  const { slug = '' } = useParams()
  const { products = [], categories = [], settings } = useCatalog()
  const product = productBySlug(products, slug)
  const add = useCart((s) => s.add)
  const setCartOpen = useCart((s) => s.setOpen)

  const colors = product ? colorsOf(product) : []
  const [color, setColor] = useState(colors[0]?.name ?? '')
  const [size, setSize] = useState('')
  const [qty, setQty] = useState(1)
  const [photo, setPhoto] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    setColor(colors[0]?.name ?? '')
    setSize('')
    setQty(1)
    setPhoto(0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug])

  const category = categories.find((c) => c.id === product?.category_id)
  const sub = category?.subcategories.find((s) => s.id === product?.subcategory_id)
  const variants = useMemo(() => product?.variants.filter((v) => v.color_name === color) ?? [], [product, color])
  const selected = variants.find((v) => v.size === size)
  const related = products.filter((p) => p.id !== product?.id && p.category_id !== product?.category_id).slice(0, 4)

  if (!product) return <NotFound />

  const images = product.images
  const tag = product.tags[0]
  const soldOut = product.variants.every((v) => v.stock <= 0)

  const addToCart = (goCheckout = false) => {
    if (!selected) { setError('Elige tu talla.'); return }
    if (selected.stock < qty) { setError(`Solo quedan ${selected.stock} en esa talla.`); return }
    setError('')
    add(selected.id, qty)
    if (goCheckout) setCartOpen(true)
  }

  return (
    <div className="mx-auto max-w-[1320px] px-4 pb-20 pt-7 sm:px-6">
      <nav aria-label="Ruta" className="mb-5 text-[13px] text-[#a3a3aa]">
        <Link to="/" className="text-[#a3a3aa]">Inicio</Link> / {category && <Link to={`/tienda/${category.slug}`} className="text-[#a3a3aa]">{category.name}</Link>} / {product.name}
      </nav>

      <div className="flex flex-wrap overflow-hidden rounded-[18px] border border-line bg-[#0f0f11]">
        {/* galería */}
        <div className="relative flex min-h-[420px] min-w-0 flex-[1_1_520px] items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_45%,#5a5a62_0%,#2a2a2f_45%,#141416_85%)] sm:min-h-[560px]">
          <span aria-hidden className="absolute right-[-30px] top-1/2 -translate-y-1/2 rotate-90 whitespace-nowrap font-display text-[120px] leading-none tracking-[0.04em] text-white/[.07] sm:text-[150px]">
            {(sub?.name ?? category?.name ?? '').toUpperCase()}
          </span>
          <div className="relative flex h-full w-full items-center justify-center p-8 text-[#d6d6db] drop-shadow-[0_20px_30px_rgba(0,0,0,.5)]">
            {images.length ? (
              <img src={images[photo]} alt={`${product.name}, foto ${photo + 1}`} className="max-h-[520px] w-full object-contain" />
            ) : (
              <ProductArt kind={category?.kind ?? 'tee'} className={category?.kind === 'shoe' || category?.kind === 'set' ? 'w-[80%]' : 'w-[55%]'} strokeWidth={category?.kind === 'shoe' ? 0.8 : 0.4} />
            )}
          </div>
          {tag && <Sticker rotate={4} className="absolute right-4 top-4 text-[16px]">{tag.toUpperCase()}</Sticker>}
          {images.length > 1 && (
            <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-4">
              <button aria-label="Foto anterior" onClick={() => setPhoto((photo - 1 + images.length) % images.length)} className="flex h-11 w-11 items-center justify-center rounded-full border border-[#6a6a72] bg-ink/50"><ChevronLeft size={18} /></button>
              <span className="text-[13px] font-bold">{photo + 1} / {images.length}</span>
              <button aria-label="Foto siguiente" onClick={() => setPhoto((photo + 1) % images.length)} className="flex h-11 w-11 items-center justify-center rounded-full border border-[#6a6a72] bg-ink/50"><ChevronRight size={18} /></button>
            </div>
          )}
        </div>

        {/* info */}
        <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-6 p-6 sm:p-10">
          <div className="flex flex-col gap-2.5">
            <span className="text-[12px] font-extrabold tracking-[0.16em] text-[#a3a3aa] uppercase">{sub?.name ?? category?.name}</span>
            <h1 className="m-0 font-display text-[44px] leading-[0.95] uppercase sm:text-[56px]">{product.name}</h1>
            <div className="flex flex-wrap items-center gap-3.5">
              <span className="text-[32px] font-extrabold text-[#f4f4f6]">{money(product.price)}</span>
              {product.compare_at_price && <span className="text-[16px] text-[#8a8a92] line-through">{money(product.compare_at_price)}</span>}
              <span className={`rounded-md px-2.5 py-1 text-[11px] font-extrabold tracking-[0.1em] ${soldOut ? 'bg-[#3a3a42] text-silver' : 'bg-silver text-ink'}`}>{soldOut ? 'AGOTADO' : 'DISPONIBLE'}</span>
            </div>
          </div>
          <p className="m-0 text-[15px] leading-relaxed text-[#c4c4ca]">{product.description}</p>
          {product.material && <p className="m-0 text-[14px] text-muted"><strong className="text-silver">Material:</strong> {product.material}</p>}

          <div className="flex flex-wrap border-y border-line">
            <div className="flex flex-[1_1_160px] flex-col gap-2.5 border-r border-line py-4 pr-4">
              <span className="text-[11px] font-extrabold tracking-[0.12em] text-[#a3a3aa]">COLOR · {color.toUpperCase()}</span>
              <div role="group" aria-label="Color" className="flex flex-wrap gap-2">
                {colors.map((c) => (
                  <button
                    key={c.name}
                    aria-label={c.name}
                    aria-pressed={c.name === color}
                    onClick={() => { setColor(c.name); setSize('') }}
                    className={`h-11 w-11 rounded-full border-2 ${c.name === color ? 'border-white shadow-[0_0_0_3px_#0f0f11_inset,0_0_16px_rgba(255,255,255,.35)]' : 'border-line-2'}`}
                    style={{ background: c.hex }}
                  />
                ))}
              </div>
            </div>
            <div className="flex flex-[1_1_120px] flex-col gap-2.5 p-4">
              <span className="text-[11px] font-extrabold tracking-[0.12em] text-[#a3a3aa]">CANTIDAD</span>
              <div className="flex items-center gap-1">
                <button aria-label="Menos" onClick={() => setQty(Math.max(1, qty - 1))} className="flex h-11 w-11 items-center justify-center rounded-lg border border-line-2"><Minus size={16} /></button>
                <span className="w-8 text-center text-[18px] font-extrabold">{qty}</span>
                <button aria-label="Más" onClick={() => setQty(Math.min(10, qty + 1))} className="flex h-11 w-11 items-center justify-center rounded-lg border border-line-2"><Plus size={16} /></button>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <span className="text-[11px] font-extrabold tracking-[0.12em] text-[#a3a3aa]">TALLA {category?.size_type === 'shoe' ? '(EU / COL)' : ''}</span>
            <div role="group" aria-label="Talla" className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {variants.map((v) => {
                const out = v.stock <= 0
                const on = v.size === size
                return (
                  <button
                    key={v.id}
                    disabled={out}
                    aria-pressed={on}
                    onClick={() => { setSize(v.size); setError('') }}
                    className={`h-12 rounded-lg border text-[15px] font-extrabold ${on ? 'border-silver bg-silver text-ink' : out ? 'border-line text-[#6a6a72] line-through' : 'border-line-2 hover:border-silver'}`}
                  >
                    {v.size}
                  </button>
                )
              })}
            </div>
            {selected && selected.stock > 0 && selected.stock <= 3 && <span className="text-[13px] text-[#e8c66e]">¡Últimas {selected.stock} unidades en esta talla!</span>}
            {error && <span role="alert" className="text-[13px] font-bold text-[#ff8a8a]">{error}</span>}
          </div>

          <div className="flex flex-col gap-3">
            <button disabled={soldOut} onClick={() => addToCart()} className="h-14 bg-chrome text-[15px] font-extrabold tracking-[0.08em] disabled:opacity-40">
              AGREGAR AL CARRITO
            </button>
            <button disabled={soldOut} onClick={() => addToCart(true)} className="flex h-[52px] items-center justify-center gap-2.5 border border-silver text-[14px] font-extrabold tracking-[0.08em] disabled:opacity-40">
              <CalendarDays size={18} /> COMPRAR Y AGENDAR ENTREGA
            </button>
            <span className="text-[13px] text-muted">Puedes apartar con {settings?.deposit_pct ?? 50}% de abono y pagar el resto al recibir.</span>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 font-display text-[40px] uppercase">Completa el outfit</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 rounded-[18px] bg-paper p-4 md:grid-cols-4 md:gap-5 md:p-6">
            {related.map((p) => <ProductCard key={p.id} product={p} category={categories.find((c) => c.id === p.category_id)} />)}
          </div>
        </section>
      )}
    </div>
  )
}
