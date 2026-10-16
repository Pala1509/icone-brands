import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Check, Package } from 'lucide-react'
import { trackOrder } from '@/lib/api'
import { money, prettyDate, waLink } from '@/lib/format'
import { useCatalog } from '@/store/catalog'
import { Btn, Field, inputCls, Spinner } from '@/components/ui'
import type { Order, OrderStatus } from '@/lib/types'

const STEPS: { key: OrderStatus[]; label: string }[] = [
  { key: ['pagado', 'abonado', 'por_confirmar'], label: 'Confirmado' },
  { key: ['empacado'], label: 'Empacado' },
  { key: ['despachado'], label: 'En camino' },
  { key: ['entregado'], label: 'Entregado' },
]

const HEADLINE: Record<OrderStatus, string> = {
  pendiente_pago: 'Esperando tu pago',
  por_confirmar: '¡Pedido recibido!',
  pagado: '¡Pedido confirmado!',
  abonado: '¡Pedido apartado!',
  empacado: 'Pedido empacado',
  despachado: '¡Va en camino!',
  entregado: '¡Entregado!',
  cancelado: 'Pedido cancelado',
  pago_fallido: 'El pago no se completó',
}

export default function Track() {
  const { code: codeParam } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { settings } = useCatalog()
  const [code, setCode] = useState(codeParam ?? '')
  const [email, setEmail] = useState(params.get('email') ?? '')
  const [order, setOrder] = useState<Order | null>(null)
  const [state, setState] = useState<'idle' | 'loading' | 'notfound' | 'error' | 'ok'>('idle')

  const lookup = useCallback(async (c: string, e: string, quiet = false) => {
    if (!quiet) setState('loading')
    try {
      const o = await trackOrder(c, e)
      setOrder(o)
      setState(o ? 'ok' : 'notfound')
    } catch {
      if (!quiet) setState('error')
    }
  }, [])

  useEffect(() => {
    if (codeParam && params.get('email')) void lookup(codeParam, params.get('email')!)
  }, [codeParam, params, lookup])

  // Al volver de Wompi el webhook puede tardar unos segundos: reintenta mientras esté pendiente.
  useEffect(() => {
    if (order?.status !== 'pendiente_pago') return
    let tries = 0
    const t = window.setInterval(() => {
      tries += 1
      if (tries > 20) return window.clearInterval(t)
      void lookup(order.code, order.customer_email || email, true)
    }, 4000)
    return () => window.clearInterval(t)
  }, [order, email, lookup])

  const submit = (ev: FormEvent) => {
    ev.preventDefault()
    navigate(`/pedido/${code.trim().toUpperCase()}?email=${encodeURIComponent(email.trim().toLowerCase())}`)
  }

  if (state === 'loading') return <Spinner label="Buscando tu pedido…" />

  if (!order) {
    return (
      <div className="mx-auto flex max-w-[520px] flex-col gap-6 px-4 py-20 sm:px-6">
        <h1 className="m-0 font-display text-[48px] uppercase leading-none">Sigue tu <span className="text-chrome">pedido</span></h1>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <Field label="Código del pedido"><input className={inputCls} value={code} onChange={(e) => setCode(e.target.value)} placeholder="IB-XXXXXX" required /></Field>
          <Field label="Correo con el que compraste"><input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
          {state === 'notfound' && <p role="alert" className="m-0 text-[14px] font-bold text-[#ff8a8a]">No encontramos un pedido con ese código y correo.</p>}
          {state === 'error' && <p role="alert" className="m-0 text-[14px] font-bold text-[#ff8a8a]">No pudimos consultar. Intenta de nuevo.</p>}
          <Btn type="submit">Buscar pedido</Btn>
        </form>
      </div>
    )
  }

  const stepIdx = STEPS.findIndex((s) => s.key.includes(order.status))
  const failed = order.status === 'cancelado' || order.status === 'pago_fallido'
  const pending = order.status === 'pendiente_pago'
  const saldo = order.total - order.amount_paid

  return (
    <div className="mx-auto flex max-w-[860px] flex-col gap-8 px-4 pb-20 pt-12 sm:px-6">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full border border-silver shadow-[0_0_40px_rgba(255,255,255,.2)]">
          {pending ? <span className="h-7 w-7 animate-spin rounded-full border-2 border-line-2 border-t-silver" /> : failed ? <Package size={32} /> : <Check size={34} strokeWidth={2.2} />}
        </div>
        <h1 className="m-0 font-display text-[44px] uppercase leading-none sm:text-[54px]"><span className="text-chrome">{HEADLINE[order.status]}</span></h1>
        <p className="m-0 text-[15px] text-[#c4c4ca]">
          Pedido <strong className="text-silver">{order.code}</strong>
          {pending && ' · estamos confirmando el pago con Wompi, esto toma unos segundos.'}
          {order.status === 'pago_fallido' && ' · no se cobró nada. Puedes intentarlo de nuevo desde la tienda.'}
        </p>
      </div>

      {!failed && !pending && (
        <ol className="m-0 grid list-none grid-cols-4 gap-1 p-0" aria-label="Estado del pedido">
          {STEPS.map((s, i) => {
            const reached = i <= stepIdx
            return (
              <li key={s.label} className="flex flex-col items-center gap-2 text-center">
                <span className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-[13px] font-extrabold ${reached ? 'border-silver bg-silver text-ink' : 'border-line-2 text-muted'}`}>{reached ? <Check size={16} /> : i + 1}</span>
                <span className={`text-[12px] font-bold sm:text-[13px] ${reached ? 'text-silver' : 'text-muted'}`}>{s.label}</span>
              </li>
            )
          })}
        </ol>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 rounded-xl border border-[#2a2a30] bg-[#0f0f11] p-5 text-[14px]">
          <span className="text-[12px] font-extrabold tracking-[0.14em] text-[#a3a3aa]">ENTREGA</span>
          <strong className="text-[17px]">{prettyDate(order.delivery_date)}{order.delivery_type !== 'nacional' ? ` · ${order.delivery_slot_label}` : ''}</strong>
          <span className="text-[#c4c4ca]">
            {order.delivery_type === 'recogida' ? `Recoges en ${settings?.pickup_address ?? 'nuestro punto'}` : `${order.delivery_type === 'nacional' ? 'Envío nacional' : 'Domicilio'} · ${order.city}${order.address ? ` · ${order.address}` : ''}`}
          </span>
          {order.tracking_number && <span className="text-[#c4c4ca]">Guía: <strong className="text-silver">{order.carrier} {order.tracking_number}</strong></span>}
        </div>
        <div className="flex flex-col gap-1.5 rounded-xl border border-[#2a2a30] bg-[#0f0f11] p-5 text-[14px] text-[#c4c4ca]">
          <span className="text-[12px] font-extrabold tracking-[0.14em] text-[#a3a3aa]">PAGO</span>
          <div className="flex justify-between"><span>Total</span><strong className="text-silver">{money(order.total)}</strong></div>
          <div className="flex justify-between"><span>Pagado</span><span>{money(order.amount_paid)}</span></div>
          {saldo > 0 && !failed && <div className="flex justify-between font-bold text-silver"><span>Pagas al recibir</span><span>{money(saldo)}</span></div>}
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-[#2a2a30] bg-[#0f0f11] p-5">
        <span className="text-[12px] font-extrabold tracking-[0.14em] text-[#a3a3aa]">PRODUCTOS</span>
        {order.items.map((it) => (
          <div key={it.id} className="flex justify-between gap-3 text-[14px]">
            <span><strong className="uppercase">{it.product_name}</strong> <span className="text-muted">· {it.color_name} · {it.size} · x{it.qty}</span></span>
            <span className="font-bold">{money(it.unit_price * it.qty)}</span>
          </div>
        ))}
        {order.discount > 0 && <div className="flex justify-between text-[14px] text-[#c4c4ca]"><span>Descuento combos</span><span>-{money(order.discount)}</span></div>}
        <div className="flex justify-between text-[14px] text-[#c4c4ca]"><span>Envío</span><span>{order.shipping ? money(order.shipping) : 'Gratis'}</span></div>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <Btn to="/tienda" variant="outline">Seguir comprando</Btn>
        {settings && (
          <a href={waLink(settings.whatsapp, `Hola Icone Brands, tengo una pregunta sobre mi pedido ${order.code}`)} target="_blank" rel="noreferrer" className="inline-flex h-[52px] items-center bg-chrome px-6 text-[14px] font-extrabold tracking-[0.08em]">
            ESCRIBIR POR WHATSAPP
          </a>
        )}
      </div>
    </div>
  )
}
