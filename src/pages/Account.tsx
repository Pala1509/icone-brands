import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { LogOut, Package, User } from 'lucide-react'
import { useAuth } from '@/store/auth'
import { useCatalog } from '@/store/catalog'
import { myOrders, updateProfile } from '@/lib/api'
import { money, prettyDate } from '@/lib/format'
import { Btn, Field, Spinner, inputCls } from '@/components/ui'
import type { Order, Profile } from '@/lib/types'
import { STATUS_LABEL, STATUS_TONE } from '@/admin/orderMeta'

export default function Account() {
  const { user, profile, status, signOut, refresh, isAdmin } = useAuth()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'datos' ? 'datos' : 'pedidos'

  if (status === 'loading') return <Spinner />
  if (!user) return <Navigate to="/ingresar?next=/cuenta" replace />

  const first = (profile?.full_name || user.email).split(' ')[0]
  const tabCls = (on: boolean) => `flex h-11 items-center gap-2 px-4 text-[13px] font-extrabold tracking-[0.08em] ${on ? 'bg-silver text-ink' : 'border border-line-2 text-silver hover:border-silver'}`

  return (
    <div className="mx-auto flex max-w-[1000px] flex-col gap-8 px-4 pb-20 pt-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="text-[12px] font-extrabold tracking-[0.2em] text-[#a3a3aa]">MI CUENTA</span>
          <h1 className="m-0 font-display text-[48px] leading-none uppercase sm:text-[60px]">Hola, <span className="skew-accent text-chrome">{first}</span></h1>
          <span className="text-[14px] text-muted">{user.email}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {isAdmin && <Btn to="/admin" className="h-11 px-5 text-[13px]">Ir al panel</Btn>}
          <button onClick={() => void signOut()} className="flex h-11 items-center gap-2 border border-line-2 px-4 text-[13px] font-bold text-[#c4c4ca] hover:text-white"><LogOut size={16} /> Cerrar sesión</button>
        </div>
      </div>

      <div role="tablist" className="flex gap-2">
        <button role="tab" aria-selected={tab === 'pedidos'} onClick={() => setParams({})} className={tabCls(tab === 'pedidos')}><Package size={16} /> MIS PEDIDOS</button>
        <button role="tab" aria-selected={tab === 'datos'} onClick={() => setParams({ tab: 'datos' })} className={tabCls(tab === 'datos')}><User size={16} /> MIS DATOS</button>
      </div>

      {tab === 'pedidos' ? <MyOrders email={user.email} /> : profile && <ProfileForm initial={profile} onSaved={refresh} />}
    </div>
  )
}

function MyOrders({ email }: { email: string }) {
  const [orders, setOrders] = useState<Order[] | null>(null)
  useEffect(() => { void myOrders().then(setOrders).catch(() => setOrders([])) }, [])
  if (!orders) return <Spinner label="Cargando tus pedidos…" />
  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-xl border border-dashed border-line-2 p-8">
        <p className="m-0 font-display text-[28px] uppercase">Aún no tienes pedidos</p>
        <p className="m-0 text-[14px] text-muted">Los pedidos que hagas con la sesión iniciada aparecen aquí.</p>
        <Btn to="/tienda" arrow className="h-12 px-6">Ir a la tienda</Btn>
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-3">
      {orders.map((o) => (
        <Link
          key={o.id}
          to={`/pedido/${o.code}?email=${encodeURIComponent(o.customer_email || email)}`}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-[#0f0f11] p-5 hover:border-[#6a6a72]"
        >
          <span className="flex flex-col gap-1">
            <span className="flex items-center gap-2.5">
              <strong className="text-[16px]">{o.code}</strong>
              <span className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${STATUS_TONE[o.status]}`}>{STATUS_LABEL[o.status]}</span>
            </span>
            <span className="text-[13px] text-[#c4c4ca]">Entrega: {prettyDate(o.delivery_date)}{o.delivery_type !== 'nacional' ? ` · ${o.delivery_slot_label}` : ''}</span>
            <span className="text-[13px] text-muted">{o.items.map((i) => i.product_name).join(', ')}</span>
          </span>
          <span className="text-[18px] font-extrabold">{money(o.total)}</span>
        </Link>
      ))}
    </div>
  )
}

function ProfileForm({ initial, onSaved }: { initial: Profile; onSaved: () => Promise<void> }) {
  const { shippingRates = [] } = useCatalog()
  const [p, setP] = useState(initial)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setP((x) => ({ ...x, [k]: v }))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMsg('')
    try {
      await updateProfile({ ...p, phone: p.phone.replace(/\D/g, '') })
      await onSaved()
      setMsg('Datos guardados. Los usaremos para llenar tu próxima compra.')
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'No se pudo guardar')
    }
    setBusy(false)
  }

  return (
    <form onSubmit={submit} className="flex max-w-[680px] flex-col gap-4">
      <div className="grid gap-3.5 sm:grid-cols-2">
        <Field label="Nombre completo"><input className={inputCls} value={p.full_name} onChange={(e) => set('full_name', e.target.value)} autoComplete="name" /></Field>
        <Field label="Celular / WhatsApp"><input className={inputCls} value={p.phone} onChange={(e) => set('phone', e.target.value)} inputMode="tel" autoComplete="tel" /></Field>
        <Field label="Cédula"><input className={inputCls} value={p.document} onChange={(e) => set('document', e.target.value)} inputMode="numeric" /></Field>
        <Field label="Ciudad">
          <select className={inputCls} value={p.city} onChange={(e) => set('city', e.target.value)}>
            <option value="">Elige</option>
            {shippingRates.map((r) => <option key={r.id} value={r.city}>{r.city}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Dirección de entrega"><input className={inputCls} value={p.address} onChange={(e) => set('address', e.target.value)} autoComplete="street-address" placeholder="Calle, número, apto / barrio" /></Field>
      <label className="flex items-center gap-3 text-[14px] text-[#c4c4ca]">
        <input type="checkbox" className="h-5 w-5 accent-[#EDEDF0]" checked={p.accepts_marketing} onChange={(e) => set('accepts_marketing', e.target.checked)} />
        Quiero enterarme de nuevos drops y promociones.
      </label>
      {msg && <p role="status" className="m-0 text-[14px] text-[#c4c4ca]">{msg}</p>}
      <button disabled={busy} className="h-[52px] self-start bg-chrome px-8 text-[14px] font-extrabold tracking-[0.08em] disabled:opacity-50">{busy ? 'GUARDANDO…' : 'GUARDAR DATOS'}</button>
    </form>
  )
}
