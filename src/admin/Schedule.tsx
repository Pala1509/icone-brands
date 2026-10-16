import { useEffect, useMemo, useState } from 'react'
import { Printer } from 'lucide-react'
import { adminListOrders } from '@/lib/api'
import { money, prettyDate, toISODate } from '@/lib/format'
import { Spinner } from '@/components/ui'
import type { Order } from '@/lib/types'
import { STATUS_LABEL, STATUS_TONE } from './orderMeta'

const ACTIVE = ['por_confirmar', 'pagado', 'abonado', 'empacado', 'despachado']

/** Hoja de ruta: entregas agendadas por día y franja. */
export default function Schedule() {
  const [orders, setOrders] = useState<Order[] | null>(null)
  useEffect(() => { void adminListOrders().then(setOrders) }, [])

  const today = toISODate(new Date())
  const byDay = useMemo(() => {
    const m = new Map<string, Map<string, Order[]>>()
    ;(orders ?? [])
      .filter((o) => ACTIVE.includes(o.status) && o.delivery_date >= today)
      .sort((a, b) => a.delivery_date.localeCompare(b.delivery_date) || a.delivery_slot_label.localeCompare(b.delivery_slot_label))
      .forEach((o) => {
        const day = m.get(o.delivery_date) ?? new Map<string, Order[]>()
        const key = o.delivery_type === 'nacional' ? 'Despachos nacionales' : o.delivery_type === 'recogida' ? `Recogida · ${o.delivery_slot_label}` : o.delivery_slot_label
        day.set(key, [...(day.get(key) ?? []), o])
        m.set(o.delivery_date, day)
      })
    return [...m.entries()]
  }, [orders, today])

  if (!orders) return <Spinner label="Cargando agenda…" />

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="m-0 font-display text-[38px] uppercase">Agenda de entregas</h1>
        <button onClick={() => window.print()} className="flex h-11 items-center gap-2 rounded-lg border border-line-2 px-4 text-[14px] font-bold print:hidden"><Printer size={18} /> Imprimir</button>
      </div>
      {byDay.length === 0 && <p className="text-muted">No hay entregas pendientes agendadas.</p>}
      {byDay.map(([day, slots]) => (
        <section key={day} className="flex flex-col gap-3">
          <h2 className="m-0 border-b border-line pb-2 text-[18px] font-extrabold">{day === today ? 'Hoy · ' : ''}{prettyDate(day)}</h2>
          {[...slots.entries()].map(([slot, list]) => (
            <div key={slot} className="flex flex-col gap-2">
              <span className="text-[12px] font-extrabold tracking-[0.12em] text-muted uppercase">{slot} · {list.length}</span>
              <div className="overflow-x-auto rounded-lg border border-line">
                <table className="w-full min-w-[640px] border-collapse text-[13px]">
                  <thead className="bg-[#121214] text-left text-muted">
                    <tr><th className="p-2.5">Pedido</th><th className="p-2.5">Cliente</th><th className="p-2.5">Dirección</th><th className="p-2.5">Prendas</th><th className="p-2.5">Cobrar</th><th className="p-2.5">Estado</th></tr>
                  </thead>
                  <tbody>
                    {list.map((o) => (
                      <tr key={o.id} className="border-t border-line align-top">
                        <td className="p-2.5 font-bold">{o.code}</td>
                        <td className="p-2.5">{o.customer_name}<br /><span className="text-muted">{o.customer_phone}</span></td>
                        <td className="p-2.5">{o.delivery_type === 'recogida' ? 'Punto de recogida' : `${o.address ?? ''}, ${o.city}`}</td>
                        <td className="p-2.5">{o.items.map((i) => `${i.qty}× ${i.product_name} (${i.size})`).join(', ')}</td>
                        <td className="p-2.5 font-bold">{o.total - o.amount_paid > 0 ? money(o.total - o.amount_paid) : '—'}</td>
                        <td className="p-2.5"><span className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${STATUS_TONE[o.status]}`}>{STATUS_LABEL[o.status]}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  )
}
