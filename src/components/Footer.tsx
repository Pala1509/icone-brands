import { Link } from 'react-router-dom'
import { CalendarDays, Lock, Smile } from 'lucide-react'
import { useCatalog } from '@/store/catalog'
import { waLink } from '@/lib/format'

export function Footer() {
  const { categories, settings } = useCatalog()
  return (
    <footer className="border-t border-[#222226] bg-ink text-silver">
      <div className="mx-auto grid max-w-[1320px] gap-6 border-b border-[#222226] px-6 py-7 sm:grid-cols-3">
        {[
          [CalendarDays, 'AGENDA TU PEDIDO', 'Elige día y hora de entrega.'],
          [Lock, 'PAGOS SEGUROS', 'Tarjeta, PSE, Nequi o contraentrega.'],
          [Smile, 'CAMBIOS FÁCILES', settings?.returns_policy ?? ''],
        ].map(([Icon, t, d]) => {
          const I = Icon as typeof Lock
          return (
            <div key={t as string} className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-silver"><I size={18} aria-hidden /></span>
              <div className="flex flex-col gap-0.5">
                <strong className="text-[13px] tracking-[0.06em]">{t as string}</strong>
                <span className="text-[12px] text-muted">{d as string}</span>
              </div>
            </div>
          )
        })}
      </div>
      <div className="mx-auto grid max-w-[1320px] grid-cols-2 gap-8 px-6 py-10 text-[14px] text-[#b5b5bc] md:grid-cols-4">
        <div className="col-span-2 flex flex-col gap-2.5 md:col-span-1">
          <span className="self-start font-brand text-[22px] font-bold tracking-[0.06em] text-chrome">ICONE BRANDS</span>
          <span>Medellín, Colombia</span>
          {settings && (
            <div className="mt-1 flex gap-2.5">
              <a href={`https://instagram.com/${settings.instagram}`} target="_blank" rel="noreferrer" className="flex h-11 items-center rounded-full border border-line-2 px-4 text-[13px] font-bold text-silver">Instagram</a>
              <a href={waLink(settings.whatsapp, 'Hola Icone Brands 👋')} target="_blank" rel="noreferrer" className="flex h-11 items-center rounded-full border border-line-2 px-4 text-[13px] font-bold text-silver">WhatsApp</a>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2.5">
          <span className="font-extrabold tracking-[0.1em] text-silver">TIENDA</span>
          {categories?.map((c) => <Link key={c.id} to={`/tienda/${c.slug}`} className="hover:text-white">{c.name}</Link>)}
        </div>
        <div className="flex flex-col gap-2.5">
          <span className="font-extrabold tracking-[0.1em] text-silver">EXPLORA</span>
          <Link to="/colecciones" className="hover:text-white">Colecciones</Link>
          <Link to="/combo" className="hover:text-white">Crea tu combo</Link>
          <Link to="/nosotros" className="hover:text-white">Sobre nosotros</Link>
        </div>
        <div className="flex flex-col gap-2.5">
          <span className="font-extrabold tracking-[0.1em] text-silver">AYUDA</span>
          <Link to="/pedido" className="hover:text-white">Seguir mi pedido</Link>
          <Link to="/nosotros#faq" className="hover:text-white">Preguntas frecuentes</Link>
          <Link to="/nosotros#faq" className="hover:text-white">Envíos y cambios</Link>
        </div>
      </div>
      <div className="mx-auto max-w-[1320px] px-6 pb-7 text-[12px] text-[#8a8a92]">© {new Date().getFullYear()} Icone Brands · Medellín</div>
    </footer>
  )
}
