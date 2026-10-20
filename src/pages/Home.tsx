import { useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Headset, Mail, RefreshCw, ShieldCheck, Truck } from 'lucide-react'
import { Btn } from '@/components/ui'
import { ProductArt } from '@/components/ProductArt'
import { ProductCard } from '@/components/ProductCard'
import { HeroParticles } from '@/components/HeroParticles'
import { CategoryIcon } from '@/components/CategoryIcon'
import { useCatalog } from '@/store/catalog'
import { subscribe } from '@/lib/api'
import type { Category, Product } from '@/lib/types'

/** Tamaño de la silueta grande según el tipo de producto */
const artSize = (kind?: Category['kind']) => (kind === 'shoe' || kind === 'set' ? 'w-[88%]' : 'w-[62%]')

export default function Home() {
  const { products = [], categories = [], settings } = useCatalog()
  const catOf = (p?: Product) => categories.find((c) => c.id === p?.category_id)

  const drop = products.find((p) => p.is_drop) ?? products[0]
  const fresh = [...products]
    .sort((a, b) => Number(b.tags.includes('nuevo')) - Number(a.tags.includes('nuevo')) || b.created_at.localeCompare(a.created_at))
    .slice(0, 6)
  const [line1, line2] = (settings?.hero_title ?? 'Hecho diferente.|Hecho para brillar.').split('|')

  return (
    <>
      {/* ---------- PORTADA (el encabezado flota encima) ---------- */}
      <section className="relative isolate flex min-h-[860px] items-end overflow-hidden sm:min-h-[640px] lg:items-center bg-ink lg:min-h-[min(88vh,820px)]">
        {settings?.hero_image ? (
          <>
            <img src={settings.hero_image} alt="" className="hero-drift absolute inset-0 -z-20 h-full w-full object-cover object-[74%_center]" />
            <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/80 to-black/25 lg:bg-gradient-to-r lg:from-black lg:via-black/70 lg:to-black/10" />
          </>
        ) : (
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_72%_45%,#34343a_0%,#141416_42%,#070708_78%)]">
            <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(255,255,255,.025)_0px,rgba(255,255,255,.025)_2px,transparent_2px,transparent_46px)]" />
            <span className="absolute -right-6 bottom-6 select-none font-display text-[clamp(140px,22vw,340px)] leading-none text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,.07)]">ICONE</span>
            <div className="absolute inset-y-0 right-0 hidden w-[52%] items-center justify-center lg:flex">
              <div className="absolute h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,.14)_0%,rgba(255,255,255,0)_68%)]" />
              {drop?.images[0] ? (
                <img src={drop.images[0]} alt="" className="relative max-h-[70%] max-w-[80%] object-contain drop-shadow-[0_40px_40px_rgba(0,0,0,.7)]" />
              ) : (
                <ProductArt kind={catOf(drop)?.kind ?? 'shoe'} className={`relative ${artSize(catOf(drop)?.kind)} -rotate-6 text-[#cfcfd4] drop-shadow-[0_30px_30px_rgba(0,0,0,.6)]`} strokeWidth={catOf(drop)?.kind === 'shoe' ? 0.6 : 0.35} />
              )}
            </div>
          </div>
        )}

        <HeroParticles className="-z-[5]" />

        <div className="mx-auto w-full max-w-[1320px] px-4 pb-16 pt-[150px] sm:px-6">
          <div className="flex max-w-[620px] flex-col gap-5">
            <span className="hero-rise text-chrome text-[13px] font-extrabold tracking-[0.2em] uppercase" style={{ '--d': '100ms' } as CSSProperties}>{settings?.hero_kicker}</span>
            <h1 className="hero-rise m-0 font-display text-[clamp(52px,7.4vw,108px)] leading-[0.92] uppercase text-[#f4f4f6]" style={{ '--d': '220ms' } as CSSProperties}>
              {line1}
              {line2 && (<><br /><span className="text-chrome chrome-shine">{line2}</span></>)}
            </h1>
            <p className="hero-rise m-0 max-w-[440px] text-[17px] leading-relaxed text-[#d4d4d9]" style={{ '--d': '380ms' } as CSSProperties}>{settings?.hero_subtitle}</p>
            <div className="hero-rise mt-2 flex flex-wrap gap-3" style={{ '--d': '520ms' } as CSSProperties}>
              <Btn to="/tienda" arrow>Comprar ahora</Btn>
              <Btn to="/colecciones" variant="outline">Ver colecciones</Btn>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- BENEFICIOS ---------- */}
      <section className="border-b border-paper-2 bg-[#f4f4f2] text-ink">
        <div className="mx-auto grid max-w-[1320px] grid-cols-2 gap-y-6 px-4 py-7 sm:px-6 lg:grid-cols-4">
          {[
            [Truck, 'Envíos a toda Colombia', 'Agenda el día y la hora de entrega'],
            [RefreshCw, 'Cambios fáciles', 'Si no te queda, te la cambiamos'],
            [ShieldCheck, 'Pago 100% seguro', 'Tarjeta, PSE, Nequi o contraentrega'],
            [Headset, 'Te atendemos', 'Por WhatsApp, todos los días'],
          ].map(([Icon, t, d], i) => {
            const I = Icon as typeof Truck
            return (
              <div key={t as string} className={`flex items-center gap-3.5 px-2 sm:px-6 ${i % 2 === 1 ? 'border-l border-paper-2' : ''} ${i === 2 ? 'lg:border-l' : ''}`}>
                <I size={30} strokeWidth={1.4} aria-hidden className="shrink-0" />
                <div className="flex flex-col gap-0.5">
                  <strong className="text-[13px] font-extrabold tracking-[0.06em] uppercase">{t as string}</strong>
                  <span className="text-[12px] text-[#5a5a60]">{d as string}</span>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* ---------- COMPRA POR CATEGORÍA ---------- */}
      <section className="bg-[#fafaf9] text-ink">
        <div className="mx-auto max-w-[1320px] px-4 pb-14 pt-12 sm:px-6">
          <h2 className="m-0 mb-7 text-center font-display text-[30px] uppercase tracking-[0.02em] sm:text-[36px]">Compra por categoría</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((c) => <CategoryTile key={c.id} cat={c} photo={c.image ?? products.find((p) => p.category_id === c.id && p.images[0])?.images[0]} />)}
          </div>
        </div>
      </section>

      {/* ---------- LO NUEVO ---------- */}
      <section className="bg-[#fafaf9] text-ink">
        <div className="mx-auto max-w-[1320px] px-4 pb-14 sm:px-6">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="m-0 font-display text-[30px] uppercase tracking-[0.02em] sm:text-[36px]">Lo nuevo</h2>
            <Link to="/tienda?filtro=nuevo" className="flex items-center gap-2 text-[13px] font-extrabold tracking-[0.1em] hover:underline">VER TODO <ArrowRight size={16} /></Link>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 lg:grid-cols-6">
            {fresh.map((p) => <ProductCard key={p.id} product={p} category={catOf(p)} compact />)}
          </div>
        </div>
      </section>

      {/* ---------- BANNERS ---------- */}
      <section className="bg-[#fafaf9] text-ink">
        <div className="mx-auto grid max-w-[1320px] gap-4 px-4 pb-16 sm:px-6 md:grid-cols-2">
          <Banner
            dark
            kicker="Arma tu combo"
            title={<>Combina y<br />paga menos.</>}
            cta="Armar combo"
            to="/combo"
            image="/banner-combo.webp"
          />
          <Banner
            kicker="Drop limitado"
            title={<>Estilos exclusivos.<br />Unidades limitadas.</>}
            cta="Ver el drop"
            to={drop ? `/producto/${drop.slug}` : '/colecciones'}
            art={drop?.images[0]
              ? <img src={drop.images[0]} alt="" className="max-h-full w-full object-contain" />
              : <ProductArt kind={catOf(drop)?.kind ?? 'shoe'} className="w-full -rotate-6 text-[#3a3a42]" strokeWidth={catOf(drop)?.kind === 'shoe' ? 0.7 : 0.4} />}
          />
        </div>
      </section>

      <Newsletter />
    </>
  )
}

function CategoryTile({ cat, photo }: { cat: Category; photo?: string | null }) {
  return (
    <Link to={`/tienda/${cat.slug}`} className="group relative isolate flex aspect-[3/4] flex-col items-center justify-end overflow-hidden bg-ink p-4 text-silver">
      {photo ? (
        <img src={photo} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
      ) : (
        <div aria-hidden className="absolute inset-0 -z-20 bg-[radial-gradient(circle_at_50%_30%,#3a3a40_0%,#19191c_55%,#0a0a0b_100%)] transition duration-500 group-hover:scale-105">
          <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(255,255,255,.03)_0px,rgba(255,255,255,.03)_1px,transparent_1px,transparent_6px)]" />
          <ProductArt kind={cat.kind} className={`absolute left-1/2 top-[34%] ${cat.kind === 'shoe' || cat.kind === 'set' ? 'w-[110%]' : 'w-[80%]'} -translate-x-1/2 -translate-y-1/2 text-white/[.06]`} strokeWidth={cat.kind === 'shoe' ? 1.2 : 0.6} />
        </div>
      )}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/55 via-55% to-black/5" />
      <CategoryIcon kind={cat.kind} className="mb-3 h-12 w-12 text-white drop-shadow-[0_2px_8px_rgba(0,0,0,.6)] transition group-hover:-translate-y-1" strokeWidth={1.3} />
      <span className="font-display text-[22px] uppercase leading-none tracking-[0.03em] text-white sm:text-[24px]">{cat.name}</span>
      <span className="mt-2 border-b border-white/70 pb-0.5 text-[11px] font-extrabold tracking-[0.14em] text-white/90 group-hover:border-white">VER TODO</span>
    </Link>
  )
}

/** image: foto de fondo (el texto va sobre la parte izquierda); si no hay, se usa `art` a la derecha */
function Banner({ dark, kicker, title, cta, to, art, image }: { dark?: boolean; kicker: string; title: ReactNode; cta: string; to: string; art?: ReactNode; image?: string }) {
  return (
    <div className={`group relative flex min-h-[220px] items-center overflow-hidden p-7 sm:p-9 ${dark ? 'bg-ink text-silver' : 'bg-[#e9e9e6] text-ink'}`}>
      {image ? (
        <>
          <img src={image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[78%_center] transition duration-700 group-hover:scale-[1.04]" />
          <span aria-hidden className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent max-sm:via-black/65" />
        </>
      ) : dark && <span aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_80%_50%,#2e2e34_0%,transparent_60%)]" />}
      <div className="relative z-10 flex max-w-[62%] flex-col gap-3 max-sm:max-w-full">
        <span className={`text-[11px] font-extrabold tracking-[0.16em] uppercase ${dark ? 'text-[#a9a9b0]' : 'text-[#5a5a60]'}`}>{kicker}</span>
        <h3 className="m-0 font-display text-[clamp(26px,3vw,36px)] leading-[1] uppercase">{title}</h3>
        <Btn to={to} variant={dark ? 'chrome' : 'outline-dark'} className="mt-2 h-11 self-start px-5 text-[12px]">{cta}</Btn>
      </div>
      {!image && art && <div aria-hidden className="absolute inset-y-4 right-4 flex w-[42%] items-center justify-center max-sm:-right-6 max-sm:w-[46%] max-sm:opacity-20">{art}</div>}
    </div>
  )
}

function Newsletter() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'busy' | 'ok'>('idle')
  const [error, setError] = useState('')
  const send = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setState('busy')
    try { await subscribe(email); setState('ok') } catch (err) { setError(err instanceof Error ? err.message : 'Intenta de nuevo.'); setState('idle') }
  }
  return (
    <section className="border-b border-[#1f1f23] bg-ink">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-5 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Mail size={34} strokeWidth={1.3} aria-hidden className="shrink-0 text-silver" />
          <div className="flex flex-col gap-0.5">
            <strong className="text-[14px] font-extrabold tracking-[0.1em]">ENTÉRATE PRIMERO</strong>
            <span className="text-[13px] text-muted">Drops nuevos, tallas que vuelven y promos solo para suscriptores.</span>
          </div>
        </div>
        {state === 'ok' ? (
          <p className="m-0 text-[14px] font-bold text-[#9fe0b8]">¡Listo! Te avisamos del próximo drop.</p>
        ) : (
          <form onSubmit={send} className="flex w-full flex-col gap-1.5 md:max-w-[560px]">
            <div className="flex w-full gap-2">
              <label htmlFor="nl-email" className="sr-only">Tu correo</label>
              <input id="nl-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Tu correo electrónico"
                className="h-12 min-w-0 flex-1 border border-line-2 bg-ink-2 px-4 text-[14px] text-silver placeholder:text-[#8a8a92] focus:border-silver focus:outline-none" />
              <button disabled={state === 'busy'} className="h-12 shrink-0 bg-chrome px-6 text-[13px] font-extrabold tracking-[0.1em] disabled:opacity-60">SUSCRIBIRME</button>
            </div>
            {error && <span role="alert" className="text-[12px] text-[#ff8a8a]">{error}</span>}
          </form>
        )}
      </div>
    </section>
  )
}
