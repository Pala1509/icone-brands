import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { adminDeleteShippingRate, adminDeleteSlot, adminSaveShippingRate, adminSaveSlot } from '@/lib/api'
import { money } from '@/lib/format'
import { Spinner } from '@/components/ui'
import type { DeliverySlot, ShippingRate } from '@/lib/types'
import { useAdminCatalog } from './adminStore'
import { ErrorNote, GhostBtn, PageHead, PrimaryBtn, Table } from './ui'

/** Tarifas de envío por ciudad y franjas horarias de entrega (con cupos). */
export default function Shipping() {
  const { data: cat, load } = useAdminCatalog()
  const [rates, setRates] = useState<ShippingRate[]>([])
  const [slots, setSlots] = useState<DeliverySlot[]>([])
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => { if (!cat) void load() }, [cat, load])
  useEffect(() => { if (cat) { setRates(structuredClone(cat.shippingRates)); setSlots(structuredClone(cat.deliverySlots)) } }, [cat])
  if (!cat) return <Spinner />

  const saveAll = async () => {
    setError('')
    setMsg('')
    try {
      for (const r of rates) {
        if (!r.city.trim()) throw new Error('Hay una ciudad sin nombre.')
        const before = cat.shippingRates.find((x) => x.id === r.id)
        if (JSON.stringify(before) !== JSON.stringify(r)) await adminSaveShippingRate(r)
      }
      for (const r of cat.shippingRates) if (!rates.some((x) => x.id === r.id)) await adminDeleteShippingRate(r.id)
      for (const s of slots) {
        if (!s.label.trim()) throw new Error('Hay una franja sin nombre.')
        const before = cat.deliverySlots.find((x) => x.id === s.id)
        if (JSON.stringify(before) !== JSON.stringify(s)) await adminSaveSlot(s)
      }
      for (const s of cat.deliverySlots) if (!slots.some((x) => x.id === s.id)) await adminDeleteSlot(s.id)
      await load()
      setMsg('Cambios guardados.')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar')
    }
  }

  const setRate = (i: number, patch: Partial<ShippingRate>) => setRates(rates.map((r, j) => (j === i ? { ...r, ...patch } : r)))
  const setSlot = (i: number, patch: Partial<DeliverySlot>) => setSlots(slots.map((s, j) => (j === i ? { ...s, ...patch } : s)))
  const cell = 'h-10 w-full rounded-md border border-line-2 bg-[#121214] px-2 text-[14px]'

  return (
    <div className="flex flex-col gap-6">
      <PageHead title="Envíos y horarios"><PrimaryBtn onClick={saveAll}>Guardar cambios</PrimaryBtn></PageHead>
      <ErrorNote>{error}</ErrorNote>
      {msg && <p role="status" className="m-0 text-[14px] text-[#9fe0b8]">{msg}</p>}

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="m-0 text-[16px] font-extrabold uppercase">Tarifas por ciudad</h2>
          <GhostBtn onClick={() => setRates([...rates, { id: crypto.randomUUID(), city: '', department: '', price: 0, eta_label: '', allows_home_slot: false }])}><Plus size={16} /> Ciudad</GhostBtn>
        </div>
        <p className="m-0 text-[13px] text-muted">“Domicilio con hora” = ciudades donde ustedes mismos entregan en la franja elegida (área metropolitana). Las demás van por envío nacional.</p>
        <Table head={['Ciudad', 'Departamento', 'Valor envío', 'Tiempo', 'Domicilio con hora', '']} minW={820}>
          {rates.map((r, i) => (
            <tr key={r.id} className="border-t border-line">
              <td className="p-2"><input aria-label="Ciudad" className={cell} value={r.city} onChange={(e) => setRate(i, { city: e.target.value })} /></td>
              <td className="p-2"><input aria-label="Departamento" className={cell} value={r.department} onChange={(e) => setRate(i, { department: e.target.value })} /></td>
              <td className="p-2"><input aria-label="Valor" className={cell} inputMode="numeric" value={r.price} onChange={(e) => setRate(i, { price: Number(e.target.value.replace(/\D/g, '')) || 0 })} /><span className="text-[11px] text-muted">{money(r.price)}</span></td>
              <td className="p-2"><input aria-label="Tiempo de entrega" className={cell} value={r.eta_label} onChange={(e) => setRate(i, { eta_label: e.target.value })} /></td>
              <td className="p-2 text-center"><input aria-label="Domicilio con hora" type="checkbox" className="h-5 w-5 accent-[#EDEDF0]" checked={r.allows_home_slot} onChange={(e) => setRate(i, { allows_home_slot: e.target.checked })} /></td>
              <td className="p-2"><button aria-label="Quitar ciudad" className="flex h-10 w-10 items-center justify-center text-[#ff8a8a]" onClick={() => setRates(rates.filter((_, j) => j !== i))}><Trash2 size={16} /></button></td>
            </tr>
          ))}
        </Table>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="m-0 text-[16px] font-extrabold uppercase">Franjas de entrega</h2>
          <GhostBtn onClick={() => setSlots([...slots, { id: crypto.randomUUID(), label: '', start_time: '09:00', end_time: '12:00', capacity: 6, active: true }])}><Plus size={16} /> Franja</GhostBtn>
        </div>
        <p className="m-0 text-[13px] text-muted">El cupo es cuántos pedidos aceptan por franja en un mismo día. Cuando se llena, el cliente ya no la puede elegir.</p>
        <Table head={['Nombre que ve el cliente', 'Desde', 'Hasta', 'Cupo por día', 'Activa', '']} minW={720}>
          {slots.map((s, i) => (
            <tr key={s.id} className="border-t border-line">
              <td className="p-2"><input aria-label="Nombre" className={cell} value={s.label} onChange={(e) => setSlot(i, { label: e.target.value })} placeholder="9:00 a 12:00 m" /></td>
              <td className="p-2"><input aria-label="Desde" type="time" className={cell} value={s.start_time.slice(0, 5)} onChange={(e) => setSlot(i, { start_time: e.target.value })} /></td>
              <td className="p-2"><input aria-label="Hasta" type="time" className={cell} value={s.end_time.slice(0, 5)} onChange={(e) => setSlot(i, { end_time: e.target.value })} /></td>
              <td className="p-2"><input aria-label="Cupo" className={cell} inputMode="numeric" value={s.capacity} onChange={(e) => setSlot(i, { capacity: Number(e.target.value.replace(/\D/g, '')) || 0 })} /></td>
              <td className="p-2 text-center"><input aria-label="Activa" type="checkbox" className="h-5 w-5 accent-[#EDEDF0]" checked={s.active} onChange={(e) => setSlot(i, { active: e.target.checked })} /></td>
              <td className="p-2"><button aria-label="Quitar franja" className="flex h-10 w-10 items-center justify-center text-[#ff8a8a]" onClick={() => setSlots(slots.filter((_, j) => j !== i))}><Trash2 size={16} /></button></td>
            </tr>
          ))}
        </Table>
      </section>
    </div>
  )
}
