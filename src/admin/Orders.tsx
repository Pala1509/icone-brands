import { useCallback, useEffect, useMemo, useState } from 'react'
import { MessageCircle, RefreshCw, X } from 'lucide-react'
import { adminListOrders, adminUpdateOrder } from '@/lib/api'
import { money, prettyDate, waLink } from '@/lib/format'
import { Spinner, inputCls } from '@/components/ui'
import type { Order, OrderStatus } from '@/lib/types'
import { NEXT_LABEL, STATUS_LABEL, STATUS_TONE, nextStatus, whatsappMessage } from './orderMeta'

const COLUMNS: { title: string; statuses: OrderStatus[] }[] = [
  { title: 'Nuevos', statuses: ['por_confirmar', 'pagado', 'abonado'] },
  { title: 'Empacados', statuses: ['empacado'] },
  { title: 'Despachados', statuses: ['despachado'] },
  { title: 'Entregados', statuses: ['entregado'] },
]

export default function Orders() {
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [error, setError] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const [showOther, setShowOther] = useState(false)

  const load = useCallback(async () => {
    setError('')
    try {
      setOrders(await adminListOrders())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron cargar los pedidos')
    }
  }, [])

  useEffect(() => {
    void load()
    const t = window.setInterval(load, 30000)
    return () => window.clearInterval(t)
  }, [load])

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return (orders ?? []).filter((o) => !needle || `${o.code} ${o.customer_name} ${o.customer_phone} ${o.city}`.toLowerCase().includes(needle))
  }, [orders, q])

  if (!orders && !error) return <Spinner label="Cargando pedidos…" />

  const open = orders?.find((o) => o.id === openId) ?? null
  const others = filtered.filter((o) => ['pendiente_pago', 'pago_fallido', 'cancelado'].includes(o.status))
  const newCount = filtered.filter((o) => COLUMNS[0].statuses.includes(o.status)).length

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="m-0 font-display text-[38px] uppercase">Pedidos {newCount > 0 && <span className="ml-2 rounded-full bg-chrome px-3 py-1 align-middle font-sans text-[14px] font-extrabold">{newCount} {newCount === 1 ? 'nuevo' : 'nuevos'}</span>}</h1>
        <div className="flex gap-2">
          <input className={`${inputCls} h-11 w-[220px]`} placeholder="Buscar código, nombre, ciudad" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar pedidos" />
          <button onClick={load} aria-label="Actualizar" className="flex h-11 w-11 items-center justify-center rounded-lg border border-line-2"><RefreshCw size={18} /></button>
        </div>
      </div>
      {error && <p role="alert" className="m-0 rounded-lg bg-[#3a1416] p-3 text-[14px] text-[#ffb3b3]">{error}</p>}

      <div className="grid gap-4 lg:grid-cols-4">
        {COLUMNS.map((col) => {
          const list = filtered.filter((o) => col.statuses.includes(o.status))
          return (
            <section key={col.title} className="flex min-w-0 flex-col gap-2.5 rounded-xl bg-[#121214] p-3">
              <h2 className="m-0 flex items-center justify-between px-1 text-[13px] font-extrabold tracking-[0.12em] uppercase">
                {col.title} <span className="text-muted">{list.length}</span>
              </h2>
              {list.length === 0 && <p className="m-0 px-1 py-4 text-[13px] text-muted">Sin pedidos</p>}
              {list.slice(0, col.title === 'Entregados' ? 15 : 100).map((o) => <OrderCard key={o.id} o={o} onOpen={() => setOpenId(o.id)} />)}
            </section>
          )
        })}
      </div>

      <div>
        <button onClick={() => setShowOther(!showOther)} className="text-[13px] font-bold text-muted underline">
          {showOther ? 'Ocultar' : 'Ver'} esperando pago, fallidos y cancelados ({others.length})
        </button>
        {showOther && (
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((o) => <OrderCard key={o.id} o={o} onOpen={() => setOpenId(o.id)} />)}
          </div>
        )}
      </div>

      {open && <OrderDetail o={open} onClose={() => setOpenId(null)} onSaved={load} />}
    </div>
  )
}

function OrderCard({ o, onOpen }: { o: Order; onOpen: () => void }) {
  return (
    <button onClick={onOpen} className="flex flex-col gap-1.5 rounded-lg border border-line bg-[#0c0c0e] p-3 text-left hover:border-[#6a6a72]">
      <span className="flex items-center justify-between gap-2">
        <strong className="text-[14px]">{o.code}</strong>
        <span className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${STATUS_TONE[o.status]}`}>{STATUS_LABEL[o.status]}</span>
      </span>
      <span className="text-[14px] font-bold">{o.customer_name}</span>
      <span className="text-[12px] text-[#c4c4ca]">{prettyDate(o.delivery_date)}{o.delivery_type !== 'nacional' ? ` · ${o.delivery_slot_label}` : ''}</span>
      <span className="flex justify-between text-[12px] text-muted">
        <span>{o.delivery_type === 'recogida' ? 'Recoge en punto' : o.city}</span>
        <span className="font-bold text-silver">{money(o.total)}</span>
      </span>
    </button>
  )
}

function OrderDetail({ o, onClose, onSaved }: { o: Order; onClose: () => void; onSaved: () => Promise<void> }) {
  const [carrier, setCarrier] = useState(o.carrier ?? '')
  const [tracking, setTracking] = useState(o.tracking_number ?? '')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const next = nextStatus(o)
  const saldo = o.total - o.amount_paid

  const save = async (patch: Parameters<typeof adminUpdateOrder>[1]) => {
    setBusy(true)
    setMsg('')
    try {
      await adminUpdateOrder(o.id, { carrier: carrier || null, tracking_number: tracking || null, ...patch })
      await onSaved()
      setMsg('Guardado. El cliente recibe un correo con el cambio.')
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'No se pudo guardar')
    }
    setBusy(false)
  }

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`Pedido ${o.code}`}>
      <button aria-label="Cerrar" className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="absolute inset-y-0 right-0 flex w-full max-w-[520px] flex-col gap-5 overflow-y-auto bg-[#0f0f11] p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="m-0 font-display text-[32px] uppercase">{o.code}</h2>
            <span className={`self-start rounded px-2 py-0.5 text-[12px] font-bold ${STATUS_TONE[o.status]}`}>{STATUS_LABEL[o.status]}</span>
          </div>
          <button aria-label="Cerrar" className="flex h-11 w-11 items-center justify-center" onClick={onClose}><X /></button>
        </div>

        <div className="flex flex-col gap-1 rounded-xl border border-line p-4 text-[14px]">
          <strong className="text-[16px]">{o.customer_name}</strong>
          <span className="text-[#c4c4ca]">{o.customer_phone} · {o.customer_email}</span>
          <span className="text-[#c4c4ca]">CC {o.customer_document}</span>
        </div>

        <div className="flex flex-col gap-1 rounded-xl border border-line p-4 text-[14px]">
          <span className="text-[12px] font-extrabold tracking-[0.12em] text-muted">ENTREGA</span>
          <strong>{prettyDate(o.delivery_date)}{o.delivery_type !== 'nacional' ? ` · ${o.delivery_slot_label}` : ' (despacho)'}</strong>
          <span className="text-[#c4c4ca]">{o.delivery_type === 'recogida' ? 'Recoge en el punto' : `${o.delivery_type === 'nacional' ? 'Envío nacional' : 'Domicilio'} · ${o.city} · ${o.address ?? ''}`}</span>
          {o.notes && <span className="mt-1 rounded bg-[#1a1a1d] p-2 text-[13px] text-[#e8e2a0]">Nota: {o.notes}</span>}
        </div>

        <div className="flex flex-col gap-2 rounded-xl border border-line p-4 text-[14px]">
          <span className="text-[12px] font-extrabold tracking-[0.12em] text-muted">PRODUCTOS</span>
          {o.items.map((it) => (
            <div key={it.id} className="flex justify-between gap-3">
              <span><strong className="uppercase">{it.product_name}</strong> <span className="text-muted">{it.color_name} · {it.size} · x{it.qty}{it.combo_ref ? ' · combo' : ''}</span></span>
              <span>{money(it.unit_price * it.qty)}</span>
            </div>
          ))}
          <div className="mt-1 flex flex-col gap-1 border-t border-line pt-2 text-[#c4c4ca]">
            {o.discount > 0 && <div className="flex justify-between"><span>Descuento</span><span>-{money(o.discount)}</span></div>}
            <div className="flex justify-between"><span>Envío</span><span>{money(o.shipping)}</span></div>
            <div className="flex justify-between font-bold text-silver"><span>Total</span><span>{money(o.total)}</span></div>
            <div className="flex justify-between"><span>Pagado ({o.payment_method === 'contraentrega' ? 'contraentrega' : o.pay_mode})</span><span>{money(o.amount_paid)}</span></div>
            {saldo > 0 && <div className="flex justify-between font-bold text-[#f0d68a]"><span>Cobrar al entregar</span><span>{money(saldo)}</span></div>}
          </div>
        </div>

        {o.delivery_type === 'nacional' && (
          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1 text-[12px] text-muted">Transportadora<input className={`${inputCls} h-11`} value={carrier} onChange={(e) => setCarrier(e.target.value)} placeholder="Ej: Servientrega" /></label>
            <label className="flex flex-col gap-1 text-[12px] text-muted">Número de guía<input className={`${inputCls} h-11`} value={tracking} onChange={(e) => setTracking(e.target.value)} /></label>
          </div>
        )}

        <a
          href={waLink(o.customer_phone, whatsappMessage(o))}
          target="_blank"
          rel="noreferrer"
          className="flex h-12 items-center justify-center gap-2.5 rounded-lg bg-[#1f7a47] text-[14px] font-extrabold tracking-[0.06em] text-white hover:bg-[#23905a]"
        >
          <MessageCircle size={18} /> ESCRIBIRLE POR WHATSAPP
        </a>

        <div className="flex flex-col gap-2">
          {next && (
            <button disabled={busy} onClick={() => save({ status: next })} className="h-12 rounded-lg bg-chrome text-[14px] font-extrabold tracking-[0.06em] disabled:opacity-50">
              {(NEXT_LABEL[next] ?? next).toUpperCase()}
            </button>
          )}
          {o.delivery_type === 'nacional' && (
            <button disabled={busy} onClick={() => save({})} className="h-11 rounded-lg border border-line-2 text-[13px] font-bold disabled:opacity-50">Guardar guía</button>
          )}
          {!['entregado', 'cancelado'].includes(o.status) && (
            <button
              disabled={busy}
              onClick={() => window.confirm(`¿Cancelar el pedido ${o.code}? El inventario se devuelve.`) && save({ status: 'cancelado' })}
              className="h-11 rounded-lg text-[13px] font-bold text-[#ff8a8a] hover:bg-[#3a1416] disabled:opacity-50"
            >
              Cancelar pedido
            </button>
          )}
          {msg && <p role="status" className="m-0 text-[13px] text-[#c4c4ca]">{msg}</p>}
        </div>
      </div>
    </div>
  )
}
