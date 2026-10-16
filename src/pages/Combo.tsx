import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { colorsOf, useCatalog } from '@/store/catalog'
import { useCart } from '@/store/cart'
import { money } from '@/lib/format'
import { ProductImage } from '@/components/ProductArt'
import type { Product } from '@/lib/types'

interface Pick { productId: string; color: string; size: string }

export default function Combo() {
  const { comboTypes = [], products = [], categories = [] } = useCatalog()
  const addCombo = useCart((s) => s.addCombo)
  const [typeIdx, setTypeIdx] = useState(0)
  const [picks, setPicks] = useState<Record<number, Pick>>({})
  const [showAll, setShowAll] = useState<Record<number, boolean>>({})
  const [added, setAdded] = useState(false)

  const type = comboTypes[typeIdx]
  const catBySlug = (slug: string) => categories.find((c) => c.slug === slug)

  const optionsFor = useMemo(
    () => (catSlugs: string[]) =>
      products.filter((p) => catSlugs.some((s) => catBySlug(s)?.id === p.category_id) && p.variants.some((v) => v.stock > 0)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [products, categories],
  )

  if (!type) return <div className="px-6 py-24 text-center text-muted">Pronto tendremos combos disponibles.</div>

  const variantOf = (pk?: Pick) => {
    if (!pk) return null
    const p = products.find((x) => x.id === pk.productId)
    return p?.variants.find((v) => v.color_name === pk.color && v.size === pk.size && v.stock > 0) ?? null
  }
  const done = type.slots.filter((_, i) => variantOf(picks[i])).length
  const total = type.slots.length
  const normal = type.slots.reduce((s, _, i) => s + (products.find((p) => p.id === picks[i]?.productId)?.price ?? 0), 0)
  const comboPrice = normal - Math.round((normal * type.discount_pct) / 100 / 100) * 100

  const choose = (slot: number, p: Product) => {
    const firstColor = colorsOf(p).find((c) => p.variants.some((v) => v.color_name === c.name && v.stock > 0))?.name ?? ''
    setPicks((prev) => ({ ...prev, [slot]: { productId: p.id, color: firstColor, size: '' } }))
    setAdded(false)
  }

  const addToCart = () => {
    const ids = type.slots.map((_, i) => variantOf(picks[i])!.id)
    addCombo(type.slug, ids)
    setAdded(true)
    setPicks({})
  }

  return (
    <div className="bg-paper text-ink">
      <section className="bg-[radial-gradient(ellipse_at_80%_20%,#3a3a40_0%,#121214_60%)] text-[#f4f4f6]">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-end justify-between gap-7 px-4 pb-10 pt-11 sm:px-6">
          <div className="flex flex-col gap-3">
            <h1 className="m-0 font-display text-[clamp(60px,8vw,120px)] leading-[0.88] uppercase">Crea tu<br /><span className="skew-accent text-chrome">combo.</span></h1>
            <p className="m-0 max-w-[440px] text-[17px] leading-relaxed text-[#d4d4d9]">Elige un tipo de combo, escoge cada prenda dentro de su categoría y llévatelo con descuento.</p>
          </div>
          <ol className="m-0 flex list-none flex-wrap gap-3 p-0">
            {['Elige el combo', 'Escoge cada prenda', 'Agenda y paga'].map((s, i) => (
              <li key={s} className="flex items-center gap-3 border border-line-2 px-4 py-3.5">
                <span className="font-display text-[30px] leading-none text-chrome">0{i + 1}</span>
                <span className="text-[13px] font-bold">{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="mx-auto flex max-w-[1320px] flex-col gap-9 px-4 pb-20 pt-9 sm:px-6">
        <section className="flex flex-col gap-4">
          <h2 className="m-0 font-display text-[30px] uppercase sm:text-[34px]">1 · ¿Qué combo quieres armar?</h2>
          <div role="group" aria-label="Tipo de combo" className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {comboTypes.map((t, i) => {
              const on = i === typeIdx
              return (
                <button
                  key={t.id}
                  aria-pressed={on}
                  onClick={() => { setTypeIdx(i); setPicks({}); setAdded(false) }}
                  className={`flex min-h-[110px] flex-col items-start gap-2 border-2 border-ink p-4 text-left ${on ? 'bg-ink text-silver' : 'hover:bg-ink/5'}`}
                >
                  <span className="flex w-full items-center justify-between gap-2">
                    <span className="font-display text-[24px] uppercase">{t.name}</span>
                    <span className={`px-2 py-1 text-[13px] font-extrabold ${on ? 'bg-chrome' : 'bg-ink text-silver'}`}>-{t.discount_pct}%</span>
                  </span>
                  <span className="text-[13px] opacity-80">{t.description}</span>
                </button>
              )
            })}
          </div>
        </section>

        <div className="flex flex-wrap items-start gap-8">
          <section className="flex min-w-0 flex-[999_1_640px] flex-col gap-8">
            <h2 className="m-0 font-display text-[30px] uppercase sm:text-[34px]">2 · Escoge tus prendas</h2>
            {type.slots.map((slot, i) => {
              const opts = optionsFor(slot.categories)
              const visible = showAll[i] ? opts : opts.slice(0, 8)
              const pk = picks[i]
              const chosen = products.find((p) => p.id === pk?.productId)
              const ok = !!variantOf(pk)
              return (
                <div key={`${type.id}-${i}`} className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <span className="flex items-center gap-2.5">
                      <span className={`flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink text-[14px] font-extrabold ${ok ? 'bg-ink text-silver' : ''}`}>{ok ? <Check size={16} /> : i + 1}</span>
                      <strong className="text-[16px] tracking-[0.06em] uppercase">{slot.label}</strong>
                    </span>
                    <Link to={`/tienda/${slot.categories[0]}`} className="text-[13px] font-bold underline">Ver toda la categoría</Link>
                  </div>
                  <div role="group" aria-label={slot.label} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {visible.map((p) => {
                      const on = pk?.productId === p.id
                      const kind = categories.find((c) => c.id === p.category_id)?.kind ?? 'tee'
                      return (
                        <button
                          key={p.id}
                          aria-pressed={on}
                          onClick={() => choose(i, p)}
                          className={`flex flex-col gap-2 border-2 p-2 pb-3 text-left ${on ? 'border-ink bg-white shadow-[6px_6px_0_#0A0A0B]' : 'border-[#c9c9c6] hover:border-ink'}`}
                        >
                          <span className="relative flex aspect-square w-full items-center justify-center overflow-hidden bg-gradient-to-b from-paper-2 to-paper-3 text-[#6a6a70]">
                            <ProductImage src={p.images[0]} kind={kind} alt="" artClass={kind === 'shoe' || kind === 'set' ? 'w-4/5' : 'w-1/2'} />
                            {on && <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-ink text-silver"><Check size={15} /></span>}
                          </span>
                          <span className="px-0.5 text-[13px] font-extrabold leading-tight uppercase">{p.name}</span>
                          <span className="px-0.5 text-[13px] font-bold opacity-70">{money(p.price)}</span>
                        </button>
                      )
                    })}
                  </div>
                  {opts.length > 8 && !showAll[i] && (
                    <button onClick={() => setShowAll({ ...showAll, [i]: true })} className="self-start text-[13px] font-bold underline">Ver {opts.length - 8} más</button>
                  )}
                  {chosen && pk && (
                    <div className="flex flex-wrap items-end gap-3 border-l-4 border-ink bg-white px-4 py-3">
                      <span className="w-full text-[13px] font-extrabold uppercase sm:w-auto sm:flex-1">{chosen.name}</span>
                      <label className="flex flex-col gap-1 text-[12px] font-bold">
                        Color
                        <select
                          value={pk.color}
                          onChange={(e) => setPicks({ ...picks, [i]: { ...pk, color: e.target.value, size: '' } })}
                          className="h-11 min-w-[120px] border-2 border-ink bg-transparent px-2 text-[14px]"
                        >
                          {colorsOf(chosen).map((c) => <option key={c.name}>{c.name}</option>)}
                        </select>
                      </label>
                      <label className="flex flex-col gap-1 text-[12px] font-bold">
                        Talla
                        <select
                          value={pk.size}
                          onChange={(e) => setPicks({ ...picks, [i]: { ...pk, size: e.target.value } })}
                          className={`h-11 min-w-[100px] border-2 bg-transparent px-2 text-[14px] ${pk.size ? 'border-ink' : 'border-[#c0392b]'}`}
                        >
                          <option value="">Elige</option>
                          {chosen.variants.filter((v) => v.color_name === pk.color).map((v) => (
                            <option key={v.id} value={v.size} disabled={v.stock <= 0}>{v.size}{v.stock <= 0 ? ' (agotada)' : ''}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                  )}
                </div>
              )
            })}
          </section>

          <aside className="sticky top-4 flex min-w-0 flex-[1_1_320px] flex-col gap-4 bg-ink p-6 text-silver">
            <div className="flex items-center justify-between gap-2.5">
              <h2 className="m-0 font-display text-[28px] uppercase">Tu combo</h2>
              <span className="rotate-3 bg-chrome px-2.5 py-1.5 font-display text-[16px]">-{type.discount_pct}%</span>
            </div>
            <span className="text-[13px] text-[#b9b9c0]">{type.name} · {done} de {total} prendas</span>
            <div aria-hidden className="h-1.5 bg-line"><div className="h-1.5 bg-gradient-to-r from-white to-[#a7a7ae] transition-all" style={{ width: `${(done / total) * 100}%` }} /></div>
            {type.slots.map((slot, i) => {
              const pk = picks[i]
              const p = products.find((x) => x.id === pk?.productId)
              const v = variantOf(pk)
              return (
                <div key={i} className="flex justify-between gap-3 border-b border-line py-3 text-[14px]">
                  <span className="flex flex-col gap-0.5">
                    <span className="text-[11px] font-extrabold tracking-[0.12em] text-[#8a8a92] uppercase">{slot.label}</span>
                    <span className={p ? 'font-bold' : 'italic text-[#6a6a72]'}>{p ? `${p.name}${v ? ` · ${v.color_name} · ${v.size}` : ' · falta talla'}` : 'Sin elegir'}</span>
                  </span>
                  {p && <span className="font-bold">{money(p.price)}</span>}
                </div>
              )
            })}
            <div className="flex flex-col gap-2 text-[14px] text-[#c4c4ca]">
              <div className="flex justify-between"><span>Precio normal</span><span className="line-through">{money(normal)}</span></div>
              <div className="flex justify-between text-[18px] font-extrabold text-[#f4f4f6]"><span>Precio combo</span><span className="text-chrome">{money(comboPrice)}</span></div>
            </div>
            {done === total ? (
              <button onClick={addToCart} className="h-14 bg-chrome text-[15px] font-extrabold tracking-[0.08em]">AGREGAR COMBO AL CARRITO</button>
            ) : (
              <button disabled className="h-14 border border-dashed border-[#4a4a52] text-[14px] font-extrabold tracking-[0.08em] text-[#9a9aa2]">
                TE {total - done === 1 ? 'FALTA 1 PRENDA' : `FALTAN ${total - done} PRENDAS`}
              </button>
            )}
            {added && <span role="status" className="text-[13px] font-bold text-[#a8e6a1]">¡Combo agregado! Puedes armar otro o ir a pagar.</span>}
          </aside>
        </div>
      </div>
    </div>
  )
}
