import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { adminDeleteCombo, adminSaveCombo } from '@/lib/api'
import { Spinner } from '@/components/ui'
import type { ComboType } from '@/lib/types'
import { useAdminCatalog } from './adminStore'
import { Drawer, ErrorNote, GhostBtn, Label, PageHead, PrimaryBtn, Toggle, aInput, slugify } from './ui'

export default function CombosAdmin() {
  const { data: cat, load } = useAdminCatalog()
  const [editing, setEditing] = useState<ComboType | null>(null)
  useEffect(() => { if (!cat) void load() }, [cat, load])
  if (!cat) return <Spinner />

  return (
    <div className="flex flex-col gap-5">
      <PageHead title="Combos" count={cat.comboTypes.length}>
        <PrimaryBtn onClick={() => setEditing({ id: crypto.randomUUID(), slug: '', name: '', description: '', discount_pct: 10, active: true, sort: cat.comboTypes.length + 1, slots: [{ label: 'Prenda 1', categories: [] }, { label: 'Prenda 2', categories: [] }] })}>
          <Plus size={18} /> Nuevo combo
        </PrimaryBtn>
      </PageHead>
      <p className="m-0 text-[13px] text-muted">Cada combo tiene espacios (ej: “Arriba”, “Zapatillas”). En cada espacio el cliente elige un producto de las categorías que permitas.</p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cat.comboTypes.map((c) => (
          <button key={c.id} onClick={() => setEditing(structuredClone(c))} className={`flex flex-col gap-2 rounded-xl border bg-[#121214] p-4 text-left hover:border-silver ${c.active ? 'border-line' : 'border-dashed border-line-2 opacity-60'}`}>
            <span className="flex items-center justify-between gap-2">
              <strong className="font-display text-[22px] font-normal uppercase">{c.name}</strong>
              <span className="rounded bg-chrome px-2 py-0.5 text-[13px] font-extrabold">-{c.discount_pct}%</span>
            </span>
            <span className="text-[13px] text-[#c4c4ca]">{c.slots.map((s) => s.label).join(' + ')}</span>
            {!c.active && <span className="text-[12px] text-muted">Inactivo</span>}
          </button>
        ))}
      </div>
      {editing && <Editor key={editing.id} initial={editing} exists={cat.comboTypes.some((c) => c.id === editing.id)} onClose={() => setEditing(null)} onDone={async () => { await load(); setEditing(null) }} />}
    </div>
  )
}

function Editor({ initial, exists, onClose, onDone }: { initial: ComboType; exists: boolean; onClose: () => void; onDone: () => Promise<void> }) {
  const { data: cat } = useAdminCatalog()
  const [c, setC] = useState(initial)
  const [error, setError] = useState('')

  const setSlot = (i: number, patch: Partial<ComboType['slots'][number]>) =>
    setC({ ...c, slots: c.slots.map((s, j) => (j === i ? { ...s, ...patch } : s)) })

  const save = async () => {
    if (c.name.trim().length < 2) return setError('Escribe el nombre.')
    if (c.slots.length < 2) return setError('Un combo necesita al menos 2 prendas.')
    if (c.slots.some((s) => s.categories.length === 0 || !s.label.trim())) return setError('Cada espacio necesita nombre y al menos una categoría.')
    if (c.discount_pct < 0 || c.discount_pct > 90) return setError('El descuento debe estar entre 0 y 90%.')
    try { await adminSaveCombo({ ...c, slug: c.slug || slugify(c.name) }); await onDone() } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo guardar') }
  }
  const del = async () => {
    if (!window.confirm(`¿Borrar el combo ${c.name}?`)) return
    try { await adminDeleteCombo(c.id); await onDone() } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo borrar') }
  }

  return (
    <Drawer wide title={exists ? 'Editar combo' : 'Nuevo combo'} onClose={onClose} footer={<><PrimaryBtn onClick={save}>Guardar</PrimaryBtn>{exists && <GhostBtn danger onClick={del}>Borrar</GhostBtn>}</>}>
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
        <Label text="Nombre"><input className={aInput} value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} /></Label>
        <Label text="Descuento %"><input className={aInput} inputMode="numeric" value={c.discount_pct} onChange={(e) => setC({ ...c, discount_pct: Number(e.target.value.replace(/[^\d.]/g, '')) || 0 })} /></Label>
        <Label text="Descripción corta" className="sm:col-span-2"><input className={aInput} value={c.description} onChange={(e) => setC({ ...c, description: e.target.value })} /></Label>
      </div>
      <Toggle on={c.active} onChange={(v) => setC({ ...c, active: v })} label="Visible en Crea tu combo" />

      <div className="flex flex-col gap-3">
        <span className="text-[12px] font-extrabold tracking-[0.12em] text-muted">ESPACIOS DEL COMBO</span>
        {c.slots.map((s, i) => (
          <div key={i} className="flex flex-col gap-2 rounded-xl border border-line p-3">
            <div className="flex gap-2">
              <input aria-label="Nombre del espacio" className={aInput} value={s.label} onChange={(e) => setSlot(i, { label: e.target.value })} />
              <button aria-label="Quitar espacio" className="flex h-11 w-11 shrink-0 items-center justify-center text-[#ff8a8a]" onClick={() => setC({ ...c, slots: c.slots.filter((_, j) => j !== i) })}><Trash2 size={16} /></button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {cat?.categories.map((k) => {
                const on = s.categories.includes(k.slug)
                return (
                  <button key={k.id} aria-pressed={on} onClick={() => setSlot(i, { categories: on ? s.categories.filter((x) => x !== k.slug) : [...s.categories, k.slug] })}
                    className={`h-9 rounded-full border px-3 text-[13px] font-bold ${on ? 'border-silver bg-silver text-ink' : 'border-line-2'}`}>
                    {k.name}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
        <GhostBtn onClick={() => setC({ ...c, slots: [...c.slots, { label: `Prenda ${c.slots.length + 1}`, categories: [] }] })}><Plus size={16} /> Agregar espacio</GhostBtn>
      </div>
      <ErrorNote>{error}</ErrorNote>
    </Drawer>
  )
}
