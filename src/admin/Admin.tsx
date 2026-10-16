import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import {
  BarChart3, Boxes, CalendarDays, FolderTree, Layers, LogOut, Package, Settings, Shirt, ShoppingCart, Sparkles, Store, Truck, Users,
} from 'lucide-react'
import { isDemo } from '@/lib/supabase'
import { useAuth } from '@/store/auth'
import { Spinner, Wordmark } from '@/components/ui'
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
    { to: '/admin/agenda', label: 'Agenda de entregas', icon: CalendarDays },
    { to: '/admin/clientes', label: 'Clientes', icon: Users },
  ] },
  { group: 'Inventario', items: [
    { to: '/admin/inventario', label: 'Inventario', icon: Boxes },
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

export default function Admin() {
  const { status, user, isAdmin, signOut } = useAuth()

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

  const link = ({ isActive }: { isActive: boolean }) =>
    `flex h-10 shrink-0 items-center gap-2.5 rounded-lg px-3 text-[14px] font-bold ${isActive ? 'bg-silver text-ink' : 'text-[#c4c4ca] hover:bg-white/5'}`

  return (
    <div className="flex min-h-screen flex-col bg-[#0c0c0e] text-silver md:flex-row">
      <aside className="flex shrink-0 flex-col gap-5 border-b border-line p-4 md:sticky md:top-0 md:h-screen md:w-[230px] md:overflow-y-auto md:border-b-0 md:border-r">
        <div className="flex items-center justify-between md:flex-col md:items-start md:gap-1">
          <Wordmark size="sm" />
          <span className="text-[11px] font-extrabold tracking-[0.16em] text-muted">PANEL ADMIN</span>
        </div>
        <nav aria-label="Panel" className="flex gap-1 overflow-x-auto md:flex-col md:gap-4 md:overflow-visible">
          {NAV.map((g) => (
            <div key={g.group} className="flex gap-1 md:flex-col">
              <span className="hidden px-3 text-[10px] font-extrabold tracking-[0.18em] text-[#6a6a72] uppercase md:block">{g.group}</span>
              {g.items.map((it) => (
                <NavLink key={it.to} to={it.to} end={it.end} className={link}><it.icon size={17} /> {it.label}</NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="mt-auto hidden flex-col gap-1 md:flex">
          <a href="/" target="_blank" rel="noreferrer" className={link({ isActive: false })}><Store size={17} /> Ver tienda</a>
          <button onClick={() => void signOut()} className={link({ isActive: false })}><LogOut size={17} /> Salir</button>
          <span className="truncate px-3 text-[11px] text-muted">{user.email}</span>
          {isDemo && <p className="m-0 mt-2 rounded-lg bg-[#2a2a10] p-3 text-[12px] text-[#e8e2a0]">Modo demo: pedidos y compras se guardan en este navegador; los cambios de catálogo se pierden al recargar.</p>}
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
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
