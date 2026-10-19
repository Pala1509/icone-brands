import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { CalendarDays, ChevronDown, Menu, Search, ShoppingBag, Truck, User, X } from 'lucide-react'
import { Wordmark } from './ui'
import { ProductArt } from './ProductArt'
import { useCatalog } from '@/store/catalog'
import { cartCount, useCart } from '@/store/cart'
import { useAuth } from '@/store/auth'

const shopBy = [
  { label: 'Lo nuevo', to: '/tienda?filtro=nuevo' },
  { label: 'Más vendido', to: '/tienda?filtro=mas-vendido' },
  { label: 'Hombre', to: '/tienda?genero=hombre' },
  { label: 'Mujer', to: '/tienda?genero=mujer' },
  { label: 'Ofertas', to: '/tienda?filtro=ofertas' },
]

/** overlay: transparente encima de la portada (solo en el inicio) */
export function Header({ overlay = false }: { overlay?: boolean }) {
  const { categories, products } = useCatalog()
  const lines = useCart((s) => s.lines)
  const user = useAuth((s) => s.user)
  const setCartOpen = useCart((s) => s.setOpen)
  const [mega, setMega] = useState(false)
  const [mobile, setMobile] = useState(false)
  const location = useLocation()
  const closeTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    setMega(false)
    setMobile(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && (setMega(false), setMobile(false))
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const drop = products?.find((p) => p.is_drop)
  const dropKind = drop && categories?.find((c) => c.id === drop.category_id)?.kind
  const count = cartCount(lines)

  const navCls = ({ isActive }: { isActive: boolean }) =>
    `flex h-11 items-center px-3.5 text-[13px] font-extrabold tracking-[0.1em] ${isActive ? 'text-white shadow-[inset_0_-3px_0_#EDEDF0]' : 'text-[#d4d4d9] hover:text-white'}`

  const hoverOpenedAt = useRef(0)
  const openSoon = () => {
    window.clearTimeout(closeTimer.current)
    if (!mega) hoverOpenedAt.current = Date.now()
    setMega(true)
  }
  // un clic justo después de abrir con el mouse no debe cerrarlo
  const toggle = () => setMega((v) => (v && Date.now() - hoverOpenedAt.current < 400 ? true : !v))
  const closeSoon = () => { closeTimer.current = window.setTimeout(() => setMega(false), 120) }

  return (
    <header
      className={`relative z-50 ${overlay && !mega ? 'border-b border-white/10 bg-gradient-to-b from-black/80 via-black/35 to-transparent' : 'border-b border-[#1f1f23] bg-ink'}`}
      onMouseLeave={closeSoon}
    >
      <div className={`border-b ${overlay && !mega ? 'border-white/10 bg-black/40' : 'border-[#1f1f23] bg-black'}`}>
        <div className="mx-auto flex h-9 max-w-[1320px] items-center justify-center gap-6 px-4 text-[11px] font-bold tracking-[0.12em] text-[#c4c4ca] sm:justify-between sm:px-6">
          <span className="hidden items-center gap-2 sm:flex"><Truck size={14} aria-hidden /> ENVÍOS A TODA COLOMBIA</span>
          <span className="flex items-center gap-2"><CalendarDays size={14} aria-hidden /> AGENDA TU ENTREGA · <span className="text-chrome">TARJETA, PSE Y NEQUI</span></span>
          <span className="hidden items-center gap-5 md:flex">
            <Link to="/nosotros#faq" className="hover:text-white">AYUDA</Link>
            <Link to="/pedido" className="hover:text-white">SEGUIR MI PEDIDO</Link>
          </span>
        </div>
      </div>
      <nav aria-label="Principal" className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <button className="flex h-11 w-11 items-center justify-center lg:hidden" aria-label="Abrir menú" onClick={() => setMobile(true)}>
          <Menu size={24} />
        </button>
        <Link to="/" aria-label="Icone Brands, inicio"><Wordmark /></Link>

        <div className="hidden items-center gap-1.5 lg:flex">
          <button
            onClick={toggle}
            onMouseEnter={openSoon}
            aria-expanded={mega}
            aria-controls="mega-menu"
            className={`flex h-11 items-center gap-1.5 px-3.5 text-[13px] font-extrabold tracking-[0.1em] ${mega || location.pathname.startsWith('/tienda') ? 'text-white shadow-[inset_0_-3px_0_#EDEDF0]' : 'text-[#d4d4d9] hover:text-white'}`}
          >
            TIENDA <ChevronDown size={14} strokeWidth={2.6} className={`transition ${mega ? 'rotate-180' : ''}`} />
          </button>
          <NavLink to="/colecciones" className={navCls} onMouseEnter={() => setMega(false)}>COLECCIONES</NavLink>
          <NavLink to="/combo" className={navCls} onMouseEnter={() => setMega(false)}>CREA TU COMBO</NavLink>
          <NavLink to="/nosotros" className={navCls} onMouseEnter={() => setMega(false)}>SOBRE NOSOTROS</NavLink>
        </div>

        <div className="flex items-center gap-1">
          <Link to="/tienda" aria-label="Buscar productos" className="hidden h-11 w-11 items-center justify-center sm:flex"><Search size={22} /></Link>
          <Link to={user ? '/cuenta' : '/ingresar'} aria-label={user ? 'Mi cuenta' : 'Iniciar sesión'} className="relative flex h-11 w-11 items-center justify-center">
            <User size={22} />
            {user && <span aria-hidden className="absolute bottom-2 right-2 h-2 w-2 rounded-full bg-[#9fe0b8]" />}
          </Link>
          <button aria-label={`Abrir carrito, ${count} productos`} onClick={() => setCartOpen(true)} className="relative flex h-11 w-11 items-center justify-center">
            <ShoppingBag size={22} />
            {count > 0 && (
              <span className="absolute right-0.5 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-silver px-1 text-[11px] font-extrabold text-ink">{count}</span>
            )}
          </button>
        </div>
      </nav>

      {mega && (
        <div id="mega-menu" onMouseEnter={openSoon} className="absolute inset-x-0 top-full hidden border-y border-line bg-[#0e0e10] shadow-[0_30px_60px_rgba(0,0,0,.6)] lg:block">
          <div className="mx-auto flex max-w-[1320px] gap-8 px-6 pb-9 pt-8">
            <div className="flex w-[190px] shrink-0 flex-col gap-3 border-r border-line pr-6">
              <span className="text-[11px] font-extrabold tracking-[0.16em] text-[#8a8a92]">COMPRAR POR</span>
              {shopBy.map((s) => (
                <Link key={s.label} to={s.to} className="font-display text-[22px] uppercase tracking-[0.02em] text-silver hover:text-white">{s.label}</Link>
              ))}
            </div>
            <div className="grid flex-1 grid-cols-3 gap-x-5 gap-y-6 xl:grid-cols-6">
              {categories?.map((c) => (
                <div key={c.id} className="flex flex-col gap-2.5">
                  <Link to={`/tienda/${c.slug}`} className="border-b border-[#2a2a30] pb-2 text-[13px] font-extrabold tracking-[0.12em] text-silver uppercase hover:text-white">{c.name}</Link>
                  {c.subcategories.map((s) => (
                    <Link key={s.id} to={`/tienda/${c.slug}/${s.slug}`} className="text-[14px] text-[#b9b9c0] hover:text-white">{s.name}</Link>
                  ))}
                  <Link to={`/tienda/${c.slug}`} className="text-[13px] font-bold text-silver underline">Ver todo</Link>
                </div>
              ))}
            </div>
            {drop && (
              <Link to={`/producto/${drop.slug}`} className="flex w-[260px] shrink-0 flex-col justify-between border border-[#2a2a30] bg-[radial-gradient(circle_at_50%_35%,#3a3a40_0%,#151517_75%)] p-4">
                <span className="self-start -rotate-3 bg-chrome px-2.5 py-1.5 font-display text-[14px]">NUEVO DROP</span>
                <span className="flex h-[130px] items-center justify-center text-[#b5b5bc]">
                  {drop.images[0] ? <img src={drop.images[0]} alt="" className="h-full object-contain" /> : <ProductArt kind={dropKind ?? 'shoe'} className="w-3/4" />}
                </span>
                <span className="flex flex-col gap-0.5">
                  <strong className="font-display text-[22px] font-normal uppercase">{drop.name}</strong>
                  <span className="text-[13px] text-[#b9b9c0] underline">Comprar ahora</span>
                </span>
              </Link>
            )}
          </div>
        </div>
      )}

      {mobile && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Menú">
          <button aria-label="Cerrar menú" className="absolute inset-0 bg-black/70" onClick={() => setMobile(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-[380px] flex-col gap-6 overflow-y-auto bg-[#0e0e10] p-5">
            <div className="flex items-center justify-between">
              <Wordmark size="sm" />
              <button aria-label="Cerrar menú" className="flex h-11 w-11 items-center justify-center" onClick={() => setMobile(false)}><X size={24} /></button>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-extrabold tracking-[0.16em] text-[#8a8a92]">TIENDA</span>
              {categories?.map((c) => (
                <details key={c.id} className="border-b border-line py-2">
                  <summary className="flex h-11 items-center font-display text-[22px] uppercase">{c.name}</summary>
                  <div className="flex flex-col gap-1 pb-2 pl-1">
                    {c.subcategories.map((s) => (
                      <Link key={s.id} to={`/tienda/${c.slug}/${s.slug}`} className="py-2 text-[15px] text-[#c4c4ca]">{s.name}</Link>
                    ))}
                    <Link to={`/tienda/${c.slug}`} className="py-2 text-[15px] font-bold underline">Ver todo</Link>
                  </div>
                </details>
              ))}
            </div>
            <div className="flex flex-col">
              {[['/colecciones', 'Colecciones'], ['/combo', 'Crea tu combo'], ['/nosotros', 'Sobre nosotros'], ['/pedido', 'Seguir mi pedido'], user ? ['/cuenta', 'Mi cuenta'] : ['/ingresar', 'Ingresar / Registrarme']].map(([to, label]) => (
                <Link key={to} to={to} className="flex h-12 items-center border-b border-line font-display text-[22px] uppercase">{label}</Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
