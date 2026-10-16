import { useEffect, useState, type FormEvent } from 'react'
import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { CalendarDays, LogOut, Package, Shirt, Store } from 'lucide-react'
import { supabase, isDemo } from '@/lib/supabase'
import { Field, inputCls, Spinner, Wordmark } from '@/components/ui'
import Orders from './Orders'
import Products from './Products'
import Schedule from './Schedule'

type AuthState = 'checking' | 'out' | 'denied' | 'in'

export default function Admin() {
  const [auth, setAuth] = useState<AuthState>(isDemo ? 'in' : 'checking')

  useEffect(() => {
    if (!supabase) return
    const check = async () => {
      const { data } = await supabase!.auth.getSession()
      if (!data.session) return setAuth('out')
      const { data: ok } = await supabase!.rpc('is_admin')
      setAuth(ok ? 'in' : 'denied')
    }
    void check()
    const { data: sub } = supabase.auth.onAuthStateChange(() => void check())
    return () => sub.subscription.unsubscribe()
  }, [])

  if (auth === 'checking') return <Spinner />
  if (auth === 'out') return <Login />
  if (auth === 'denied') {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-6 py-24 text-center">
        <p className="font-display text-[30px] uppercase">Sin permiso</p>
        <p className="text-muted">Tu usuario no es administrador de la tienda.</p>
        <button className="h-12 bg-chrome px-6 font-extrabold" onClick={() => supabase?.auth.signOut()}>CERRAR SESIÓN</button>
      </div>
    )
  }

  const link = ({ isActive }: { isActive: boolean }) =>
    `flex h-11 items-center gap-2.5 rounded-lg px-3 text-[14px] font-bold ${isActive ? 'bg-silver text-ink' : 'text-[#c4c4ca] hover:bg-white/5'}`

  return (
    <div className="flex min-h-screen flex-col bg-[#0c0c0e] text-silver md:flex-row">
      <aside className="flex shrink-0 flex-col gap-6 border-b border-line p-4 md:w-[220px] md:border-b-0 md:border-r">
        <div className="flex items-center justify-between md:flex-col md:items-start md:gap-1">
          <Wordmark size="sm" />
          <span className="text-[11px] font-extrabold tracking-[0.16em] text-muted">PANEL</span>
        </div>
        <nav className="flex gap-1 overflow-x-auto md:flex-col" aria-label="Panel">
          <NavLink to="/admin" end className={link}><Package size={18} /> Pedidos</NavLink>
          <NavLink to="/admin/agenda" className={link}><CalendarDays size={18} /> Agenda</NavLink>
          <NavLink to="/admin/productos" className={link}><Shirt size={18} /> Productos</NavLink>
          <a href="/" target="_blank" rel="noreferrer" className={link({ isActive: false })}><Store size={18} /> Ver tienda</a>
        </nav>
        {!isDemo && (
          <button onClick={() => supabase?.auth.signOut()} className="mt-auto hidden h-11 items-center gap-2.5 px-3 text-[14px] text-muted hover:text-white md:flex">
            <LogOut size={18} /> Salir
          </button>
        )}
        {isDemo && <p className="m-0 rounded-lg bg-[#2a2a10] p-3 text-[12px] text-[#e8e2a0]">Modo demo: los cambios se guardan solo en este navegador.</p>}
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-6">
        <Routes>
          <Route index element={<Orders />} />
          <Route path="agenda" element={<Schedule />} />
          <Route path="productos" element={<Products />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
    </div>
  )
}

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await supabase!.auth.signInWithPassword({ email, password })
    if (error) setError('Correo o contraseña incorrectos.')
    setBusy(false)
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4">
      <form onSubmit={submit} className="flex w-full max-w-[380px] flex-col gap-5 rounded-2xl border border-line bg-[#0f0f11] p-7">
        <div className="flex flex-col items-center gap-2"><Wordmark /><span className="text-[12px] font-extrabold tracking-[0.16em] text-muted">PANEL DE LA TIENDA</span></div>
        <Field label="Correo"><input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></Field>
        <Field label="Contraseña"><input className={inputCls} type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required /></Field>
        {error && <p role="alert" className="m-0 text-[13px] font-bold text-[#ff8a8a]">{error}</p>}
        <button disabled={busy} className="h-12 bg-chrome font-extrabold tracking-[0.08em] disabled:opacity-50">{busy ? 'ENTRANDO…' : 'ENTRAR'}</button>
      </form>
    </div>
  )
}
