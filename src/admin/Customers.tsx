import { useEffect, useMemo, useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { adminListCustomers, adminListOrders } from '@/lib/api'
import { money, waLink } from '@/lib/format'
import { Spinner } from '@/components/ui'
import type { Customer, Order } from '@/lib/types'
import { Empty, PageHead, SearchInput, Table, Toolbar } from './ui'

interface Row { key: string; name: string; email: string; phone: string; city: string; registered: boolean; marketing: boolean; orders: number; spent: number; last: string | null }

/** Clientes registrados + compradores sin cuenta (agrupados por correo). */
export default function Customers() {
  const [customers, setCustomers] = useState<Customer[] | null>(null)
  const [orders, setOrders] = useState<Order[]>([])
  const [q, setQ] = useState('')
  const [onlyMarketing, setOnlyMarketing] = useState(false)

  useEffect(() => { void Promise.all([adminListCustomers(), adminListOrders()]).then(([c, o]) => { setCustomers(c); setOrders(o) }) }, [])

  const rows = useMemo<Row[]>(() => {
    if (!customers) return []
    const valid = orders.filter((o) => !['cancelado', 'pago_fallido', 'pendiente_pago'].includes(o.status))
    const map = new Map<string, Row>()
    customers.forEach((c) => map.set(c.email, {
      key: c.id, name: c.full_name, email: c.email, phone: c.phone, city: c.city, registered: true, marketing: c.accepts_marketing,
      orders: c.orders_count, spent: c.total_spent, last: c.last_order_at,
    }))
    // compradores invitados (sin cuenta)
    valid.filter((o) => !o.user_id).forEach((o) => {
      const r = map.get(o.customer_email) ?? { key: o.customer_email, name: o.customer_name, email: o.customer_email, phone: o.customer_phone, city: o.city, registered: false, marketing: false, orders: 0, spent: 0, last: null }
      if (!r.registered) { r.orders += 1; r.spent += o.total; if (!r.last || o.created_at > r.last) r.last = o.created_at }
      map.set(o.customer_email, r)
    })
    const needle = q.trim().toLowerCase()
    return [...map.values()]
      .filter((r) => (!onlyMarketing || r.marketing) && (!needle || `${r.name} ${r.email} ${r.phone} ${r.city}`.toLowerCase().includes(needle)))
      .sort((a, b) => b.spent - a.spent)
  }, [customers, orders, q, onlyMarketing])

  if (!customers) return <Spinner label="Cargando clientes…" />

  const exportCsv = () => {
    const head = ['Nombre', 'Correo', 'Celular', 'Ciudad', 'Cuenta', 'Acepta promociones', 'Pedidos', 'Total comprado']
    const lines = rows.map((r) => [r.name, r.email, r.phone, r.city, r.registered ? 'Sí' : 'Invitado', r.marketing ? 'Sí' : 'No', r.orders, r.spent])
    const csv = [head, ...lines].map((l) => l.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'clientes-icone.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHead title="Clientes" count={rows.length}>
        <button onClick={exportCsv} className="flex h-10 items-center rounded-lg border border-line-2 px-4 text-[13px] font-bold hover:border-silver">Exportar CSV</button>
      </PageHead>
      <Toolbar>
        <SearchInput value={q} onChange={setQ} placeholder="Buscar nombre, correo, celular o ciudad" />
        <label className="flex h-11 shrink-0 items-center gap-2 text-[13px] font-bold"><input type="checkbox" className="h-5 w-5 accent-[#EDEDF0]" checked={onlyMarketing} onChange={(e) => setOnlyMarketing(e.target.checked)} /> Solo los que aceptan promociones</label>
      </Toolbar>
      {rows.length === 0 ? <Empty>Aún no hay clientes.</Empty> : (
        <Table head={['Cliente', 'Contacto', 'Ciudad', 'Pedidos', 'Total comprado', '']} minW={760}>
          {rows.map((r) => (
            <tr key={r.key} className="border-t border-line">
              <td className="p-3"><strong>{r.name || '—'}</strong><br /><span className="text-[12px] text-muted">{r.registered ? 'Con cuenta' : 'Invitado'}{r.marketing ? ' · acepta promos' : ''}</span></td>
              <td className="p-3 text-[13px]">{r.email}<br /><span className="text-muted">{r.phone}</span></td>
              <td className="p-3">{r.city || '—'}</td>
              <td className="p-3">{r.orders}</td>
              <td className="p-3 font-bold">{money(r.spent)}</td>
              <td className="p-3">
                {r.phone && (
                  <a href={waLink(r.phone, `Hola ${r.name.split(' ')[0]} 👋 te escribimos de Icone Brands.`)} target="_blank" rel="noreferrer" aria-label={`WhatsApp a ${r.name}`} className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1f7a47] text-white">
                    <MessageCircle size={16} />
                  </a>
                )}
              </td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  )
}
