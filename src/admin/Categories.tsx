import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { adminDeleteCategory, adminDeleteSubcategory, adminSaveCategory, adminSaveSubcategory } from '@/lib/api'
import { Spinner } from '@/components/ui'
import type { Category, ProductKind, Subcategory } from '@/lib/types'
import { useAdminCatalog } from './adminStore'
import { Drawer, ErrorNote, GhostBtn, ImageField, Label, PageHead, PrimaryBtn, VideoField, aInput, slugify } from './ui'

const KINDS: [ProductKind, string][] = [['shoe', 'Calzado'], ['set', 'Conjunto'], ['hoodie', 'Buzo / chaqueta'], ['tee', 'Camiseta'], ['pants', 'Pantalón'], ['acc', 'Accesorio']]
const SIZES: [Category['size_type'], string][] = [['shoe', 'Numérica (37-44)'], ['apparel', 'Ropa (S-XXL)'], ['one', 'Talla única']]

export default function Categories() {
  const { data: cat, load } = useAdminCatalog()
  const [editing, setEditing] = useState<Category | null>(null)
  useEffect(() => { if (!cat) void load() }, [cat, load])
  if (!cat) return <Spinner />

  return (
    <div className="flex flex-col gap-5">
      <PageHead title="Categorías" count={cat.categories.length}>
        <PrimaryBtn onClick={() => setEditing({ id: crypto.randomUUID(), slug: '', name: '', kind: 'tee', size_type: 'apparel', sort: cat.categories.length + 1, subcategories: [] })}>
          <Plus size={18} /> Nueva categoría
        </PrimaryBtn>
      </PageHead>
      <p className="m-0 text-[13px] text-muted">Así se arma el mega menú de TIENDA: cada categoría es una columna y sus subcategorías los enlaces.</p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cat.categories.map((c) => (
          <button key={c.id} onClick={() => setEditing(structuredClone(c))} className="flex flex-col gap-2 rounded-xl border border-line bg-[#121214] p-4 text-left hover:border-silver">
            <span className="flex items-center justify-between">
              <strong className="font-display text-[24px] font-normal uppercase">{c.name}</strong>
              <span className="text-[12px] text-muted">{cat.products.filter((p) => p.category_id === c.id).length} productos</span>
            </span>
            <span className="text-[13px] text-[#c4c4ca]">{c.subcategories.map((s) => s.name).join(' · ') || 'Sin subcategorías'}</span>
          </button>
        ))}
      </div>
      {editing && <CategoryEditor key={editing.id} initial={editing} exists={cat.categories.some((c) => c.id === editing.id)} onClose={() => setEditing(null)} onDone={async () => { await load(); setEditing(null) }} />}
    </div>
  )
}

function CategoryEditor({ initial, exists, onClose, onDone }: { initial: Category; exists: boolean; onClose: () => void; onDone: () => Promise<void> }) {
  const [c, setC] = useState(initial)
  const [subs, setSubs] = useState<Subcategory[]>(initial.subcategories)
  const [removed, setRemoved] = useState<Subcategory[]>([])
  const [newSub, setNewSub] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const addSub = () => {
    const name = newSub.trim()
    if (!name) return
    setSubs([...subs, { id: crypto.randomUUID(), category_id: c.id, name, slug: slugify(name), sort: subs.length + 1 }])
    setNewSub('')
  }

  const save = async () => {
    if (c.name.trim().length < 2) return setError('Escribe el nombre.')
    setBusy(true)
    setError('')
    try {
      const { subcategories: _s, ...row } = { ...c, slug: c.slug || slugify(c.name) }
      void _s
      await adminSaveCategory(row)
      for (const s of removed) await adminDeleteSubcategory(s)
      for (const [i, s] of subs.entries()) await adminSaveSubcategory({ ...s, sort: i + 1, slug: s.slug || slugify(s.name) })
      await onDone()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar')
      setBusy(false)
    }
  }

  const del = async () => {
    if (!window.confirm(`¿Borrar la categoría ${c.name}?`)) return
    try { await adminDeleteCategory(c.id); await onDone() } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo borrar') }
  }

  return (
    <Drawer title={exists ? 'Editar categoría' : 'Nueva categoría'} onClose={onClose} footer={<><PrimaryBtn disabled={busy} onClick={save}>Guardar</PrimaryBtn>{exists && <GhostBtn danger onClick={del}>Borrar</GhostBtn>}</>}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Label text="Nombre"><input className={aInput} value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} /></Label>
        <Label text="Dirección web (slug)"><input className={aInput} value={c.slug} placeholder={slugify(c.name)} onChange={(e) => setC({ ...c, slug: slugify(e.target.value) })} /></Label>
        <Label text="Tipo (para el dibujo de respaldo)">
          <select className={aInput} value={c.kind} onChange={(e) => setC({ ...c, kind: e.target.value as ProductKind })}>
            {KINDS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </Label>
        <Label text="Tipo de tallas">
          <select className={aInput} value={c.size_type} onChange={(e) => setC({ ...c, size_type: e.target.value as Category['size_type'] })}>
            {SIZES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </Label>
        <Label text="Orden en el menú"><input className={aInput} inputMode="numeric" value={c.sort} onChange={(e) => setC({ ...c, sort: Number(e.target.value) || 0 })} /></Label>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-[12px] font-extrabold tracking-[0.12em] text-muted">FOTO EN EL INICIO</span>
        <ImageField aspect="aspect-[3/4]" width="max-w-[180px]" value={c.image} onChange={(url) => setC({ ...c, image: url })} hint="Foto vertical. Sale en «Compra por categoría» con el ícono encima. Sin foto se usa la de un producto de la categoría." />
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-[12px] font-extrabold tracking-[0.12em] text-muted">VIDEO EN LA TIENDA</span>
        <VideoField value={c.video} onChange={(url) => setC({ ...c, video: url })} hint="Video horizontal de 6 a 15 segundos, sin audio, MP4, máximo 25 MB. Se repite en bucle detrás del título. Sin video se muestra la foto de arriba." />
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-[12px] font-extrabold tracking-[0.12em] text-muted">SUBCATEGORÍAS</span>
        {subs.map((s, i) => (
          <div key={s.id} className="flex items-center gap-2">
            <input aria-label="Nombre de subcategoría" className={aInput} value={s.name} onChange={(e) => setSubs(subs.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
            <button aria-label={`Quitar ${s.name}`} className="flex h-11 w-11 shrink-0 items-center justify-center text-[#ff8a8a]" onClick={() => { setSubs(subs.filter((x) => x.id !== s.id)); if (initial.subcategories.some((x) => x.id === s.id)) setRemoved([...removed, s]) }}>
              <Trash2 size={16} />
            </button>
          </div>
        ))}
        <div className="flex gap-2">
          <input className={aInput} placeholder="Nueva subcategoría" value={newSub} onChange={(e) => setNewSub(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addSub()} />
          <GhostBtn onClick={addSub}><Plus size={16} /> Agregar</GhostBtn>
        </div>
      </div>
      <ErrorNote>{error}</ErrorNote>
    </Drawer>
  )
}
