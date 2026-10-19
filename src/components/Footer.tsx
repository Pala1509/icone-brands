import { Link } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import { useCatalog } from '@/store/catalog'
import { waLink } from '@/lib/format'

const PAYMENTS = ['VISA', 'MASTERCARD', 'PSE', 'NEQUI']

export function Footer() {
  const { categories, settings } = useCatalog()
  const col = 'flex flex-col gap-2.5'
  const head = 'mb-1 text-[12px] font-extrabold tracking-[0.14em] text-silver'
  const link = 'text-[13px] text-[#a9a9b0] hover:text-white'

  return (
    <footer className="relative overflow-hidden bg-ink text-silver">
      <span aria-hidden className="pointer-events-none absolute -bottom-6 right-[-2%] select-none font-display text-[clamp(120px,20vw,300px)] leading-none text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,.06)]">ICONE</span>

      <div className="relative mx-auto grid max-w-[1320px] grid-cols-2 gap-8 px-4 pb-10 pt-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="col-span-2 flex flex-col gap-3 md:col-span-1">
          <span className="self-start font-brand text-[24px] font-bold tracking-[0.06em] text-chrome">ICONE BRANDS</span>
          <p className="m-0 max-w-[260px] text-[13px] leading-relaxed text-[#a9a9b0]">Ropa y zapatillas premium en textil turco y peruano. Desde Medellín para toda Colombia.</p>
          {settings && (
            <div className="mt-1 flex gap-2">
              <a href={`https://instagram.com/${settings.instagram}`} target="_blank" rel="noreferrer" aria-label="Instagram" className="flex h-10 w-10 items-center justify-center rounded-full border border-line-2 hover:border-silver">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
              </a>
              <a href={waLink(settings.whatsapp, 'Hola Icone Brands 👋')} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="flex h-10 w-10 items-center justify-center rounded-full border border-line-2 hover:border-silver">
                <MessageCircle size={18} aria-hidden />
              </a>
            </div>
          )}
        </div>
        <div className={col}>
          <span className={head}>TIENDA</span>
          {categories?.map((c) => <Link key={c.id} to={`/tienda/${c.slug}`} className={link}>{c.name}</Link>)}
        </div>
        <div className={col}>
          <span className={head}>AYUDA</span>
          <Link to="/pedido" className={link}>Seguir mi pedido</Link>
          <Link to="/nosotros#faq" className={link}>Envíos y entregas</Link>
          <Link to="/nosotros#faq" className={link}>Cambios y devoluciones</Link>
          <Link to="/nosotros#faq" className={link}>Preguntas frecuentes</Link>
          <Link to="/cuenta" className={link}>Mi cuenta</Link>
        </div>
        <div className={col}>
          <span className={head}>ICONE</span>
          <Link to="/nosotros" className={link}>Sobre nosotros</Link>
          <Link to="/colecciones" className={link}>Colecciones</Link>
          <Link to="/combo" className={link}>Crea tu combo</Link>
        </div>
      </div>

      <div className="relative mx-auto flex max-w-[1320px] flex-col gap-4 border-t border-[#1f1f23] px-4 py-6 text-[12px] text-[#8a8a92] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <span>© {new Date().getFullYear()} Icone Brands · Medellín, Colombia</span>
        <ul aria-label="Medios de pago" className="m-0 flex list-none flex-wrap gap-1.5 p-0">
          {PAYMENTS.map((p) => (
            <li key={p} className="rounded border border-line-2 bg-ink-2 px-2.5 py-1 text-[10px] font-extrabold tracking-[0.1em] text-[#c4c4ca]">{p}</li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
