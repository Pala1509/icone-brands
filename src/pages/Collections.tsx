import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useCatalog } from '@/store/catalog'
import { ProductArt } from '@/components/ProductArt'
import { Btn, Sticker } from '@/components/ui'
import type { Collection } from '@/lib/types'

const THEME: Record<Collection['theme'], { bg: string; fg: string; muted: string }> = {
  dark: { bg: 'radial-gradient(ellipse at 60% 30%, #2e2e33 0%, #0c0c0e 75%)', fg: '#f4f4f6', muted: '#a3a3aa' },
  steel: { bg: 'radial-gradient(ellipse at 60% 30%, #44444c 0%, #121214 75%)', fg: '#f4f4f6', muted: '#b5b5bc' },
  red: { bg: 'radial-gradient(ellipse at 60% 30%, #5a1a1e 0%, #140a0b 75%)', fg: '#f4f4f6', muted: '#c9a9ab' },
  light: { bg: 'linear-gradient(180deg, #e4e4e1 0%, #c9c9c6 100%)', fg: '#0a0a0b', muted: '#4a4a50' },
}

export default function Collections() {
  const { collections = [], products = [] } = useCatalog()
  const featured = collections.find((c) => c.is_featured) ?? collections[0]
  const rest = collections.filter((c) => c.id !== featured?.id)
  const year = new Date().getFullYear()

  return (
    <>
      <section className="mx-auto flex max-w-[1320px] flex-wrap items-end justify-between gap-5 px-4 pb-8 pt-12 sm:px-6">
        <div className="flex flex-col gap-2.5">
          <span className="text-[12px] font-extrabold tracking-[0.2em] text-[#a3a3aa]">TEMPORADA {year}</span>
          <h1 className="m-0 font-display text-[clamp(64px,9vw,136px)] leading-[0.88] uppercase">Colec<span className="text-chrome">ciones</span></h1>
        </div>
        <p className="m-0 max-w-[380px] text-[16px] leading-relaxed text-[#c4c4ca]">Cada drop cuenta una historia. Piezas pensadas para combinarse entre sí, en cantidades limitadas.</p>
      </section>

      {featured && (
        <section className="mx-auto max-w-[1320px] px-4 pb-6 sm:px-6">
          <Link to={`/colecciones/${featured.slug}`} className="group flex min-h-[420px] flex-wrap overflow-hidden border border-[#2a2a30] hover:border-[#8a8a92]" style={{ background: THEME[featured.theme].bg }}>
            <div className="z-[1] flex flex-[1_1_380px] flex-col justify-end gap-3.5 p-8 sm:p-11">
              <Sticker className="self-start text-[16px]">ÚLTIMO DROP</Sticker>
              <h2 className="m-0 font-display text-[64px] leading-[0.9] uppercase text-[#f4f4f6] sm:text-[92px]">
                {featured.name.split(' ')[0]}<br /><span className="skew-accent text-chrome">{featured.name.split(' ').slice(1).join(' ')}</span>
              </h2>
              <span className="max-w-[360px] text-[15px] text-[#c4c4ca]">{featured.description} {featured.product_ids.length} piezas.</span>
              <span className="mt-1.5 flex items-center gap-2.5 text-[14px] font-extrabold tracking-[0.1em]">VER COLECCIÓN <ArrowRight size={18} /></span>
            </div>
            <div className="relative flex min-h-[300px] flex-[1_1_380px] items-center justify-center text-[#d6d6db]">
              {featured.cover_image ? (
                <img src={featured.cover_image} alt="" className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <ProductArt kind="shoe" className="w-[75%] -rotate-[10deg] drop-shadow-[0_30px_30px_rgba(0,0,0,.6)]" strokeWidth={0.7} />
              )}
            </div>
          </Link>
        </section>
      )}

      <section className="mx-auto grid max-w-[1320px] gap-6 px-4 pb-20 sm:px-6 md:grid-cols-2">
        {rest.map((c) => {
          const t = THEME[c.theme]
          const count = c.product_ids.filter((id) => products.some((p) => p.id === id)).length
          return (
            <Link key={c.id} to={`/colecciones/${c.slug}`} className="relative flex min-h-[360px] flex-col justify-end overflow-hidden border border-[#2a2a30] p-7 hover:border-[#8a8a92]" style={{ background: t.bg }}>
              {c.cover_image && <img src={c.cover_image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" />}
              <span className="absolute right-6 top-5 text-[12px] font-extrabold tracking-[0.12em]" style={{ color: t.muted }}>{count} PIEZAS</span>
              <span className="relative mb-1.5 self-start -rotate-[4deg] font-marker text-[18px]" style={{ color: t.fg }}>{c.note}</span>
              <span className="relative font-display text-[52px] leading-[0.92] uppercase sm:text-[58px]" style={{ color: t.fg }}>{c.name}</span>
              <span className="relative mt-2 text-[14px]" style={{ color: t.muted }}>{c.description}</span>
            </Link>
          )
        })}
      </section>

      <section className="bg-paper text-ink">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-6 px-4 py-14 sm:px-6">
          <h2 className="m-0 font-display text-[40px] leading-[0.95] uppercase sm:text-[48px]">¿Te gustan varias piezas?<br />Ármalas en un combo.</h2>
          <Btn to="/combo" variant="ink" arrow>Crear mi combo</Btn>
        </div>
      </section>
    </>
  )
}
