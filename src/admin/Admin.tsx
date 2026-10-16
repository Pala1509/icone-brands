import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import {
  BarChart3, Boxes, CalendarDays, ExternalLink, FolderTree, Layers, LogOut, Menu, Package, Settings, Shirt, ShoppingCart, Sparkles, Truck, Users, X,
} from 'lucide-react'
import { isDemo } from '@/lib/supabase'
import { useAuth } from '@/store/auth'
import { Spinner } from '@/components/ui'
import Dashboard from './Dashboard'
import Orders from './Orders'
import Schedule from './Schedule'
import Inventory from './Inventory'
import Purchases from './Purchases'
import Products from './Products'
import Categories from './Categories'
import CollectionsAdmin from './CollectionsAdmin'
import CombosAdmin from './CombosAdmin'
import Shipping from './Shipping'
import Customers from './Customers'
import SettingsPage from './SettingsPage'

const NAV: { group: string; items: { to: string; label: string; icon: typeof Package; end?: boolean }[] }[] = [
  { group: 'Ventas', items: [
    { to: '/admin', label: 'Resumen', icon: BarChart3, end: true },
    { to: '/admin/pedidos', label: 'Pedidos', icon: Package },
    { to: '/admin/agenda', label: 'Agenda', icon: CalendarDays },
    { to: '/admin/clientes', label: 'Clientes', icon: Users },
  ] },
  { group: 'Inventario', items: [
    { to: '/admin/inventario', label: 'Stock', icon: Boxes },
    { to: '/admin/compras', label: 'Compras', icon: ShoppingCart },
  ] },
  { group: 'Catálogo', items: [
    { to: '/admin/productos', label: 'Productos', icon: Shirt },
    { to: '/admin/categorias', label: 'Categorías', icon: FolderTree },
    { to: '/admin/colecciones', label: 'Colecciones', icon: Layers },
    { to: '/admin/combos', label: 'Combos', icon: Sparkles },
  ] },
  { group: 'Tienda', items: [
    { to: '/admin/envios', label: 'Envíos y horarios', icon: Truck },
    { to: '/admin/ajustes', label: 'Ajustes', icon: Settings },
  ] },
]

function Sidebar({ email, onSignOut, onNavigate, onClose }: { email: string; onSignOut: () => void; onNavigate?: () => void; onClose?: () => void }) {
  const initials = email.slice(0, 2).toUpperCase()
  const link = ({ isActive }: { isActive: boolean }) =>
    `group relative flex h-9 items-center gap-3 rounded-md px-3 text-[13px] font-semibold whitespace-nowrap transition-colors ${
      isActive ? 'bg-white/[.08] text-white' : 'text-[#a9a9b0] hover:bg-white/[.04] hover:text-white'
    }`

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 px-5 pb-5 pt-6">
        <Link to="/admin" onClick={onNavigate} className="flex items-baseline gap-2">
          <span className="font-brand text-[20px] font-bold tracking-[0.06em] text-chrome">ICONE</span>
          <span className="rounded bg-white/[.08] px-1.5 py-0.5 text-[10px] font-extrabold tracking-[0.14em] text-[#a9a9b0]">ADMIN</span>
        </Link>
        <span className="flex items-center gap-1">
          {isDemo && <span title="Modo demo: pedidos y compras se guardan en este navegador; los cambios de catálogo se pierden al recargar." className="rounded-full border border-[#5a5320] px-2 py-0.5 text-[10px] font-bold text-[#e8e2a0]">DEMO</span>}
          {onClose && <button aria-label="Cerrar menú" onClick={onClose} className="flex h-9 w-9 items-center justify-center"><X size={18} /></button>}
        </span>
      </div>

      <nav aria-label="Panel" className="scroll-thin flex-1 overflow-y-auto px-3 pb-4">
        {NAV.map((g) => (
          <div key={g.group} className="mb-5">
            <span className="mb-1.5 block px-3 text-[10px] font-bold tracking-[0.16em] text-[#5f5f67] uppercase">{g.group}</span>
            <div className="flex flex-col gap-0.5">
              {g.items.map((it) => (
                <NavLink key={it.to} to={it.to} end={it.end} onClick={onNavigate} className={link}>
                  {({ isActive }) => (
                    <>
                      {isActive && <span aria-hidden className="bg-chrome absolute left-0 top-1.5 h-6 w-[3px] rounded-r" />}
                      <it.icon size={16} strokeWidth={isActive ? 2.2 : 1.8} className="shrink-0" />
                      <span className="truncate">{it.label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-[#1c1c20] p-3">
        <a href="/" target="_blank" rel="noreferrer" className="mb-2 flex h-9 items-center gap-3 rounded-md px-3 text-[13px] font-semibold text-[#a9a9b0] hover:bg-white/[.04] hover:text-white">
          <ExternalLink size={16} /> Ver tienda
        </a>
        <div className="flex items-center gap-2.5 rounded-lg bg-white/[.03] p-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-chrome text-[11px] font-extrabold">{initials}</span>
          <span className="min-w-0 flex-1 truncate text-[12px] text-[#c4c4ca]" title={email}>{email}</span>
          <button onClick={onSignOut} aria-label="Cerrar sesión" title="Cerrar sesión" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#a9a9b0] hover:bg-white/[.06] hover:text-white">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Admin() {
  const { status, user, isAdmin, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])

  if (status === 'loading') return <Spinner />
  if (!user) return <Navigate to="/ingresar?next=/admin" replace />
  if (!isAdmin) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-6 py-24 text-center">
        <p className="font-display text-[30px] uppercase">Sin permiso</p>
        <p className="text-muted">La cuenta {user.email} no es administradora de la tienda.</p>
        <div className="flex gap-2">
          <a href="/" className="flex h-12 items-center border border-line-2 px-5 font-bold">Ir a la tienda</a>
          <button className="h-12 bg-chrome px-5 font-extrabold" onClick={() => void signOut()}>CERRAR SESIÓN</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0c0c0e] text-silver">
      {/* escritorio: barra fija */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[240px] border-r border-[#1c1c20] bg-[#08080a] lg:block">
        <Sidebar email={user.email} onSignOut={() => void signOut()} />
      </aside>

      {/* móvil: barra superior + cajón */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#1c1c20] bg-[#08080a] px-4 lg:hidden">
        <button aria-label="Abrir menú" onClick={() => setOpen(true)} className="flex h-10 w-10 items-center justify-center"><Menu size={22} /></button>
        <span className="font-brand text-[18px] font-bold tracking-[0.06em] text-chrome">ICONE</span>
        <span className="w-10" />
      </header>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menú del panel">
          <button aria-label="Cerrar menú" className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[260px] border-r border-[#1c1c20] bg-[#08080a]">
            <Sidebar email={user.email} onSignOut={() => void signOut()} onNavigate={() => setOpen(false)} onClose={() => setOpen(false)} />
          </div>
        </div>
      )}

      <main className="min-w-0 p-4 sm:p-6 lg:ml-[240px] lg:p-8">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="pedidos" element={<Orders />} />
          <Route path="agenda" element={<Schedule />} />
          <Route path="clientes" element={<Customers />} />
          <Route path="inventario" element={<Inventory />} />
          <Route path="compras" element={<Purchases />} />
          <Route path="productos" element={<Products />} />
          <Route path="categorias" element={<Categories />} />
          <Route path="colecciones" element={<CollectionsAdmin />} />
          <Route path="combos" element={<CombosAdmin />} />
          <Route path="envios" element={<Shipping />} />
          <Route path="ajustes" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
    </div>
  )
}
