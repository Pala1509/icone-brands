import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, ArrowRight } from 'lucide-react'
import { adminListOrders } from '@/lib/api'
import { money, prettyDate, toISODate } from '@/lib/format'
import { Spinner } from '@/components/ui'
import type { Order } from '@/lib/types'
import { useAdminCatalog } from './adminStore'
import { PageHead } from './ui'

const SOLD = ['pagado', 'abonado', 'por_confirmar', 'empacado', 'despachado', 'entregado']
const OPEN = ['pagado', 'abonado', 'por_confirmar', 'empacado', 'despachado']

const day = (iso: string) => toISODate(new Date(iso))

export default function Dashboard() {
  const [orders, setOrders] = useState<Order[] | null>(null)
  const { data: cat, load } = useAdminCatalog()
  const [hover, setHover] = useState<number | null>(null)

  useEffect(() => {
    void adminListOrders().then(setOrders)
    if (!cat) void load()
  }, [cat, load])

  const stats = useMemo(() => {
    if (!orders) return null
    const today = toISODate(new Date())
    const tomorrow = toISODate(new Date(Date.now() + 86400000))
    const sold = orders.filter((o) => SOLD.includes(o.status))
    const sum = (list: Order[]) => list.reduce((s, o) => s + o.total, 0)
    const since = (days: number) => {
      const from = toISODate(new Date(Date.now() - (days - 1) * 86400000))
      return sold.filter((o) => day(o.created_at) >= from)
    }
    const monthPrefix = today.slice(0, 7)
    const month = sold.filter((o) => day(o.created_at).startsWith(monthPrefix))
    const series = Array.from({ length: 14 }, (_, i) => {
      const d = toISODate(new Date(Date.now() - (13 - i) * 86400000))
      const list = sold.filter((o) => day(o.created_at) === d)
      return { d, total: sum(list), count: list.length }
    })
    const top = new Map<string, number>()
    since(30).forEach((o) => o.items.forEach((i) => top.set(i.product_name, (top.get(i.product_name) ?? 0) + i.qty)))
    return {
      today: since(1), week: since(7), month,
      avg: month.length ? Math.round(sum(month) / month.length) : 0,
      toCollect: orders.filter((o) => OPEN.includes(o.status)).reduce((s, o) => s + (o.total - o.amount_paid), 0),
      newOnes: orders.filter((o) => ['pagado', 'abonado', 'por_confirmar'].includes(o.status)).length,
      deliveriesToday: orders.filter((o) => OPEN.includes(o.status) && o.delivery_date === today).length,
      deliveriesTomorrow: orders.filter((o) => OPEN.includes(o.status) && o.delivery_date === tomorrow).length,
      series, sum,
      top: [...top.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5),
    }
  }, [orders])

  const stock = useMemo(() => {
    if (!cat) return null
    const rows = cat.products.filter((p) => p.active).flatMap((p) => p.variants.map((v) => ({ p, v })))
    return {
      out: rows.filter((r) => r.v.stock <= 0),
      low: rows.filter((r) => r.v.stock > 0 && r.v.stock <= 2),
      units: rows.reduce((s, r) => s + r.v.stock, 0),
      atCost: rows.reduce((s, r) => s + r.v.stock * (r.p.cost ?? 0), 0),
      atPrice: rows.reduce((s, r) => s + r.v.stock * r.p.price, 0),
    }
  }, [cat])

  if (!stats || !stock) return <Spinner label="Cargando resumen…" />
  const max = Math.max(1, ...stats.series.map((s) => s.total))

  const Kpi = ({ label, value, sub }: { label: string; value: string; sub?: string }) => (
    <div className="flex flex-col gap-1 rounded-xl border border-line bg-[#121214] p-4">
      <span className="text-[12px] font-bold tracking-[0.08em] text-muted uppercase">{label}</span>
      <span className="text-[26px] font-extrabold leading-tight">{value}</span>
      {sub && <span className="text-[12px] text-muted">{sub}</span>}
    </div>
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHead title="Resumen"><span className="text-[13px] text-muted">{prettyDate(toISODate(new Date()))}</span></PageHead>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Ventas hoy" value={money(stats.sum(stats.today))} sub={`${stats.today.length} pedido${stats.today.length === 1 ? "" : "s"}`} />
        <Kpi label="Últimos 7 días" value={money(stats.sum(stats.week))} sub={`${stats.week.length} pedido${stats.week.length === 1 ? "" : "s"}`} />
        <Kpi label="Este mes" value={money(stats.sum(stats.month))} sub={`Ticket promedio ${money(stats.avg)}`} />
        <Kpi label="Por cobrar al entregar" value={money(stats.toCollect)} sub="Abonos y contraentregas" />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Link to="/admin/pedidos" className="flex items-center justify-between rounded-xl border border-line bg-[#121214] p-4 hover:border-silver">
          <span className="flex flex-col"><span className="text-[12px] font-bold text-muted uppercase">Pedidos por atender</span><span className="text-[28px] font-extrabold">{stats.newOnes}</span></span><ArrowRight size={18} />
        </Link>
        <Link to="/admin/agenda" className="flex items-center justify-between rounded-xl border border-line bg-[#121214] p-4 hover:border-silver">
          <span className="flex flex-col"><span className="text-[12px] font-bold text-muted uppercase">Entregas hoy / mañana</span><span className="text-[28px] font-extrabold">{stats.deliveriesToday} / {stats.deliveriesTomorrow}</span></span><ArrowRight size={18} />
        </Link>
        <Link to="/admin/inventario?filtro=bajo" className="flex items-center justify-between rounded-xl border border-line bg-[#121214] p-4 hover:border-silver">
          <span className="flex flex-col">
            <span className="text-[12px] font-bold text-muted uppercase">Tallas agotadas / por agotarse</span>
            <span className="flex items-center gap-2 text-[28px] font-extrabold">{stock.out.length} / {stock.low.length} {stock.out.length > 0 && <AlertTriangle size={20} className="text-[#f0d68a]" aria-label="Atención" />}</span>
          </span><ArrowRight size={18} />
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <section className="flex flex-col gap-3 rounded-xl border border-line bg-[#121214] p-5">
          <h2 className="m-0 text-[14px] font-extrabold tracking-[0.06em] uppercase">Ventas por día · últimos 14 días</h2>
          <div className="relative flex h-[200px] items-end gap-[2px] border-b border-line-2" role="img" aria-label="Ventas por día de los últimos 14 días">
            {stats.series.map((s, i) => (
              <div
                key={s.d}
                className="relative flex h-full flex-1 items-end"
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
              >
                <div className={`w-full rounded-t-[4px] ${hover === i ? 'bg-white' : 'bg-[#b5b5bc]'}`} style={{ height: `${Math.max(s.total ? 3 : 0, (s.total / max) * 100)}%` }} />
                {hover === i && (
                  <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-line-2 bg-ink px-2.5 py-1.5 text-[12px]">
                    <strong>{prettyDate(s.d)}</strong><br />{money(s.total)} · {s.count} pedidos
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between text-[11px] text-muted">
            <span>{prettyDate(stats.series[0].d)}</span><span>Hoy</span>
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-xl border border-line bg-[#121214] p-5">
          <h2 className="m-0 text-[14px] font-extrabold tracking-[0.06em] uppercase">Más vendidos · 30 días</h2>
          {stats.top.length === 0 ? <p className="m-0 text-[13px] text-muted">Aún no hay ventas.</p> : (
            <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
              {stats.top.map(([name, qty], i) => (
                <li key={name} className="flex items-center justify-between gap-3 text-[14px]">
                  <span><span className="mr-2 text-muted">#{i + 1}</span>{name}</span><strong>{qty} und</strong>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-[#121214] p-4"><span className="text-[12px] font-bold text-muted uppercase">Unidades en inventario</span><div className="text-[24px] font-extrabold">{stock.units.toLocaleString('es-CO')}</div></div>
        <div className="rounded-xl border border-line bg-[#121214] p-4"><span className="text-[12px] font-bold text-muted uppercase">Valor a precio de venta</span><div className="text-[24px] font-extrabold">{money(stock.atPrice)}</div></div>
        <div className="rounded-xl border border-line bg-[#121214] p-4"><span className="text-[12px] font-bold text-muted uppercase">Valor a costo</span><div className="text-[24px] font-extrabold">{stock.atCost ? money(stock.atCost) : '—'}</div>{!stock.atCost && <span className="text-[12px] text-muted">Pon el costo en cada producto</span>}</div>
      </section>
    </div>
  )
}
