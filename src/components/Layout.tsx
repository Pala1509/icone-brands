import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Header } from './Header'
import { Footer } from './Footer'
import { CartDrawer } from './CartDrawer'
import { Spinner } from './ui'
import { useCatalog } from '@/store/catalog'
import { isDemo } from '@/lib/supabase'

export function Layout() {
  const { status, error, load } = useCatalog()
  const { pathname, hash } = useLocation()
  const isHome = pathname === '/'

  useEffect(() => { void load() }, [load])

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])

  return (
    <div className="relative flex min-h-screen flex-col bg-ink">
      {/* en el inicio el encabezado flota encima de la portada */}
      <div className={isHome ? 'absolute inset-x-0 top-0 z-50' : undefined}>
        {isDemo && (
          <div className="bg-[#2a2a10] px-4 py-1.5 text-center text-[12px] text-[#e8e2a0]">
            Modo demo: datos de ejemplo y pagos simulados. Configura Supabase para usar datos reales.
          </div>
        )}
        <Header overlay={isHome} />
      </div>
      <main className="flex-1">
        {status === 'error' ? (
          <div className="mx-auto max-w-xl px-6 py-24 text-center">
            <p className="font-display text-[32px] uppercase">No pudimos cargar la tienda</p>
            <p className="mt-2 text-muted">{error}</p>
            <button className="mt-6 h-12 bg-chrome px-6 font-extrabold" onClick={() => load(true)}>REINTENTAR</button>
          </div>
        ) : status !== 'ready' ? <Spinner /> : <Outlet />}
      </main>
      <Footer />
      <CartDrawer />
    </div>
  )
}
