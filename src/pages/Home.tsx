import { useState } from 'react'
import { Btn, SectionTitle, Sticker, TornEdge } from '@/components/ui'
import { ProductArt } from '@/components/ProductArt'
import { ProductCard } from '@/components/ProductCard'
import { useCatalog } from '@/store/catalog'
import { money } from '@/lib/format'

export default function Home() {
  const { products = [], categories = [] } = useCatalog()
  const drops = products.filter((p) => p.is_drop).slice(0, 4)
  const [active, setActive] = useState(0)
  const drop = drops[active] ?? products[0]
  const dropCat = categories.find((c) => c.id === drop?.category_id)
  const headline = (drop?.drop_headline ?? drop?.name ?? '').split('|')
  const best = products
    .filter((p) => p.best_rank != null)
    .sort((a, b) => (a.best_rank ?? 99) - (b.best_rank ?? 99))
    .slice(0, 4)
  const bestList = best.length ? best : products.slice(0, 4)

  return (
    <>
      {/* ---------- HERO: último drop ---------- */}
      {drop && (
        <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_66%_40%,#3a3a40_0%,#19191c_38%,#0a0a0b_75%)]">
          <div aria-hidden className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(255,255,255,.025)_0px,rgba(255,255,255,.025)_2px,transparent_2px,transparent_46px)]" />
          <div className="relative mx-auto flex max-w-[1320px] flex-wrap items-center gap-10 px-4 pb-24 pt-10 sm:px-6 sm:pt-12">
            <div className="flex flex-[1_1_420px] flex-col gap-5">
              <Sticker className="self-start">NUEVO DROP</Sticker>
              <h1 className="m-0 font-display text-[clamp(60px,8vw,124px)] leading-[0.9] uppercase text-[#f4f4f6]">
                {headline[0]}
                {headline[1] && (<><br /><span className="skew-accent text-chrome">{headline[1]}</span></>)}
                {headline[2] && (<><br />{headline[2]}</>)}
              </h1>
              <p className="m-0 max-w-[440px] text-[17px] leading-relaxed text-[#d4d4d9]">{drop.description}</p>
              <div className="flex items-baseline gap-3.5">
                <span className="text-[34px] font-extrabold text-[#f4f4f6]">{money(drop.price)}</span>
                <span className="text-[13px] font-bold tracking-[0.1em] text-[#b5b5bc]">UNIDADES LIMITADAS</span>
              </div>
              <div className="flex flex-wrap gap-3">
                <Btn to={`/producto/${drop.slug}`} arrow>Comprar ahora</Btn>
                <Btn to="/colecciones" variant="outline">Ver todo el drop</Btn>
              </div>
            </div>

            <div className="flex flex-[1_1_520px] flex-col gap-4">
              <div className="relative flex h-[360px] items-center justify-center sm:h-[460px]">
                <div aria-hidden className="absolute h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,.16)_0%,rgba(255,255,255,0)_68%)]" />
                <span aria-hidden className="absolute font-display text-[150px] leading-none tracking-[0.04em] text-white/5 sm:text-[200px]">DROP</span>
                <div className="relative flex h-full w-full items-center justify-center text-[#d6d6db] drop-shadow-[0_30px_30px_rgba(0,0,0,.6)]">
                  {drop.images[0] ? (
                    <img src={drop.images[0]} alt={drop.name} className="max-h-full max-w-full object-contain" />
                  ) : (
                    <ProductArt kind={dropCat?.kind ?? 'shoe'} className={`${dropCat?.kind === 'shoe' || dropCat?.kind === 'set' ? 'w-[85%] -rotate-6' : 'w-[60%]'}`} strokeWidth={dropCat?.kind === 'shoe' ? 0.7 : 0.4} />
                  )}
                </div>
                <Sticker tone="paper" rotate={3} className="absolute right-1 top-4">EDICIÓN<br />LIMITADA</Sticker>
                <Sticker tone="ink" rotate={-4} className="absolute bottom-12 left-0">AGÉNDALO<br />DESDE HOY</Sticker>
              </div>
              {drops.length > 1 && (
                <div className="flex flex-col gap-2.5">
                  <span className="text-[12px] font-extrabold tracking-[0.14em] text-[#b5b5bc]">EN ESTE DROP</span>
                  <div role="group" aria-label="Productos del drop" className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {drops.map((d, i) => (
                      <button
                        key={d.id}
                        aria-pressed={i === active}
                        onClick={() => setActive(i)}
                        className={`flex min-h-16 items-end p-3 text-left text-[11px] font-extrabold leading-tight tracking-[0.04em] uppercase ${i === active ? 'bg-chrome border border-silver' : 'border border-line-2 bg-white/5 text-silver hover:border-[#8a8a92]'}`}
                      >
                        {d.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      <div className="relative z-[2] -mt-[33px]"><TornEdge from="transparent" to="#EDEDEA" /></div>

      {/* ---------- LO MÁS VENDIDO ---------- */}
      <section className="bg-paper text-ink">
        <div className="mx-auto max-w-[1320px] px-4 pb-20 pt-10 sm:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <SectionTitle dark>Lo más vendido</SectionTitle>
            <Btn to="/tienda?filtro=mas-vendido" variant="ink" arrow className="h-12 px-5 text-[13px]">Ir a la tienda</Btn>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-5">
            {bestList.map((p, i) => (
              <ProductCard key={p.id} product={p} category={categories.find((c) => c.id === p.category_id)} badge={`#${i + 1}`} />
            ))}
          </div>
        </div>
      </section>

      <TornEdge from="#EDEDEA" to="#0F0F11" flip />

      {/* ---------- AGENDA ---------- */}
      <section className="overflow-hidden bg-[#0f0f11]">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center gap-10 px-4 pb-20 pt-14 sm:px-6">
          <div className="flex flex-[1_1_280px] justify-center">
            <div className="relative w-[280px] -rotate-4 bg-[#f4f4f2] p-3 pb-11 shadow-[0_20px_50px_rgba(0,0,0,.6)]">
              <span aria-hidden className="bg-chrome absolute -left-5 -top-3.5 h-[30px] w-[120px] -rotate-[24deg] opacity-90" />
              <img src="/logo-icone.jpg" alt="Icone Brands" className="h-[300px] w-full object-cover" />
            </div>
          </div>
          <div className="flex flex-[2_1_420px] flex-col gap-5">
            <h2 className="m-0 font-display text-[clamp(46px,5.4vw,78px)] leading-[0.95] uppercase text-[#f4f4f6]">
              Hecho para ti.<br /><span className="skew-accent text-chrome">Agenda tu pedido</span><br />cuando quieras.
            </h2>
            <p className="m-0 max-w-[460px] text-[16px] leading-relaxed text-[#c4c4ca]">
              Elige el día y la hora de entrega, o aparta tu talla con un abono. Te confirmamos por correo y puedes seguir tu pedido en línea.
            </p>
            <div className="flex flex-wrap gap-3">
              <Btn to="/tienda" arrow>Comprar y agendar</Btn>
              <Btn to="/combo" variant="outline">Armar un combo</Btn>
            </div>
          </div>
          <div className="relative hidden h-[300px] flex-[1_1_260px] lg:block">
            <span className="absolute right-2 top-0 rotate-[8deg] text-center font-marker text-[22px] leading-tight text-[#f4f4f6]">Calidad que<br />se siente</span>
            <div className="absolute left-0 top-16 h-[150px] w-[230px] rotate-[5deg] bg-[#f4f4f2] p-2 shadow-[0_14px_30px_rgba(0,0,0,.6)]">
              <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#3a3a42] to-[#16161a] text-[11px] tracking-[0.1em] text-[#9a9aa2]">TEXTIL TURCO</div>
            </div>
            <div className="absolute left-10 top-[180px] h-[120px] w-[230px] -rotate-6 bg-[#f4f4f2] p-2 shadow-[0_14px_30px_rgba(0,0,0,.6)]">
              <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#2a2a2f] to-[#0e0e10] text-[11px] tracking-[0.1em] text-[#9a9aa2]">ALGODÓN PIMA</div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
