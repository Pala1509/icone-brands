import { useEffect, useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, Plus, Star, X } from 'lucide-react'
import { adminDeleteCollection, adminSaveCollection, adminUploadImage } from '@/lib/api'
import { Spinner } from '@/components/ui'
import type { Collection } from '@/lib/types'
import { useAdminCatalog } from './adminStore'
import { Drawer, ErrorNote, GhostBtn, Label, PageHead, PrimaryBtn, Toggle, aInput, slugify } from './ui'

const THEMES: [Collection['theme'], string][] = [['dark', 'Negro'], ['steel', 'Acero'], ['red', 'Rojo'], ['light', 'Claro']]

export default function CollectionsAdmin() {
  const { data: cat, load } = useAdminCatalog()
  const [editing, setEditing] = useState<Collection | null>(null)
  useEffect(() => { if (!cat) void load() }, [cat, load])
  if (!cat) return <Spinner />

  return (
    <div className="flex flex-col gap-5">
      <PageHead title="Colecciones" count={cat.collections.length}>
        <PrimaryBtn onClick={() => setEditing({ id: crypto.randomUUID(), slug: '', name: '', note: '', description: '', cover_image: null, theme: 'dark', is_featured: false, sort: cat.collections.length + 1, product_ids: [] })}>
          <Plus size={18} /> Nueva colección
        </PrimaryBtn>
      </PageHead>
      <p className="m-0 text-[13px] text-muted">La colección <strong className="text-silver">destacada</strong> sale grande arriba en la página de Colecciones.</p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cat.collections.map((c) => (
          <button key={c.id} onClick={() => setEditing(structuredClone(c))} className="flex flex-col gap-1.5 rounded-xl border border-line bg-[#121214] p-4 text-left hover:border-silver">
            <span className="flex items-center gap-2">
              <strong className="font-display text-[24px] font-normal uppercase">{c.name}</strong>
              {c.is_featured && <Star size={16} className="fill-current text-[#f0d68a]" aria-label="Destacada" />}
            </span>
            <span className="text-[13px] text-[#c4c4ca]">{c.description}</span>
            <span className="text-[12px] text-muted">{c.product_ids.length} piezas</span>
          </button>
        ))}
      </div>
      {editing && <Editor key={editing.id} initial={editing} exists={cat.collections.some((c) => c.id === editing.id)} onClose={() => setEditing(null)} onDone={async () => { await load(); setEditing(null) }} />}
    </div>
  )
}

function Editor({ initial, exists, onClose, onDone }: { initial: Collection; exists: boolean; onClose: () => void; onDone: () => Promise<void> }) {
  const { data: cat } = useAdminCatalog()
  const [c, setC] = useState(initial)
  const [q, setQ] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const candidates = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return (cat?.products ?? []).filter((p) => !c.product_ids.includes(p.id) && (!needle || p.name.toLowerCase().includes(needle))).slice(0, 8)
  }, [cat, q, c.product_ids])

  const move = (i: number, d: number) => {
    const ids = [...c.product_ids]
    const j = i + d
    if (j < 0 || j >= ids.length) return
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
    setC({ ...c, product_ids: ids })
  }

  const save = async () => {
    if (c.name.trim().length < 2) return setError('Escribe el nombre.')
    setBusy(true)
    try { await adminSaveCollection({ ...c, slug: c.slug || slugify(c.name) }); await onDone() } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo guardar'); setBusy(false) }
  }
  const del = async () => {
    if (!window.confirm(`¿Borrar la colección ${c.name}? Los productos no se borran.`)) return
    try { await adminDeleteCollection(c.id); await onDone() } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo borrar') }
  }

  return (
    <Drawer wide title={exists ? 'Editar colección' : 'Nueva colección'} onClose={onClose} footer={<><PrimaryBtn disabled={busy} onClick={save}>Guardar</PrimaryBtn>{exists && <GhostBtn danger onClick={del}>Borrar</GhostBtn>}</>}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Label text="Nombre"><input className={aInput} value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} /></Label>
        <Label text="Frase a mano (ej: para el frío)"><input className={aInput} value={c.note ?? ''} onChange={(e) => setC({ ...c, note: e.target.value })} /></Label>
        <Label text="Descripción" className="sm:col-span-2"><input className={aInput} value={c.description ?? ''} onChange={(e) => setC({ ...c, description: e.target.value })} /></Label>
        <Label text="Color de la tarjeta">
          <select className={aInput} value={c.theme} onChange={(e) => setC({ ...c, theme: e.target.value as Collection['theme'] })}>
            {THEMES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </Label>
        <Label text="Foto de portada">
          <span className="flex items-center gap-2">
            {c.cover_image && <img src={c.cover_image} alt="" className="h-11 w-16 rounded object-cover" />}
            <input type="file" accept="image/*" className="text-[13px]" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setC({ ...c, cover_image: await adminUploadImage(f) }) }} />
          </span>
        </Label>
      </div>
      <Toggle on={c.is_featured} onChange={(v) => setC({ ...c, is_featured: v })} label="Colección destacada (último drop)" />

      <div className="flex flex-col gap-2">
        <span className="text-[12px] font-extrabold tracking-[0.12em] text-muted">PIEZAS · {c.product_ids.length}</span>
        {c.product_ids.map((id, i) => {
          const p = cat?.products.find((x) => x.id === id)
          return (
            <div key={id} className="flex items-center gap-2 rounded-lg border border-line px-3 py-1.5">
              <span className="flex-1 text-[14px]">{p?.name ?? 'Producto eliminado'}</span>
              <button aria-label="Subir" className="flex h-9 w-9 items-center justify-center" onClick={() => move(i, -1)}><ArrowUp size={15} /></button>
              <button aria-label="Bajar" className="flex h-9 w-9 items-center justify-center" onClick={() => move(i, 1)}><ArrowDown size={15} /></button>
              <button aria-label="Quitar" className="flex h-9 w-9 items-center justify-center text-[#ff8a8a]" onClick={() => setC({ ...c, product_ids: c.product_ids.filter((x) => x !== id) })}><X size={15} /></button>
            </div>
          )
        })}
        <input className={aInput} placeholder="Buscar producto para agregar" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="flex flex-wrap gap-2">
          {candidates.map((p) => (
            <button key={p.id} onClick={() => setC({ ...c, product_ids: [...c.product_ids, p.id] })} className="flex h-9 items-center gap-1.5 rounded-full border border-line-2 px-3 text-[13px] hover:border-silver">
              <Plus size={14} /> {p.name}
            </button>
          ))}
        </div>
      </div>
      <ErrorNote>{error}</ErrorNote>
    </Drawer>
  )
}
