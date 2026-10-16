import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ImagePlus, Plus, Trash2, X } from 'lucide-react'
import { adminSaveProduct, adminSaveVariants, adminUploadImage, type Catalog } from '@/lib/api'
import { useAdminCatalog } from './adminStore'
import { FilterSelect, PageHead, PrimaryBtn, SearchInput, Toolbar } from './ui'
import { money } from '@/lib/format'
import { Spinner, inputCls } from '@/components/ui'
import { ProductImage } from '@/components/ProductArt'
import type { Product, ProductTag, Variant } from '@/lib/types'

const SIZES = { shoe: ['37', '38', '39', '40', '41', '42', '43', '44'], apparel: ['S', 'M', 'L', 'XL', 'XXL'], one: ['Única'] }
const TAGS: ProductTag[] = ['nuevo', 'top', 'ultimos', 'oferta']
const slugify = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

const blankProduct = (cat: Catalog): Product => ({
  id: crypto.randomUUID(), slug: '', name: '', description: '', material: null, category_id: cat.categories[0]?.id ?? '', subcategory_id: null,
  gender: 'unisex', price: 0, compare_at_price: null, tags: [], best_rank: null, is_drop: false, drop_headline: null, images: [], active: true,
  cost: null, created_at: new Date().toISOString(), variants: [],
})

export default function Products() {
  const { data: cat, load } = useAdminCatalog()
  const [editing, setEditing] = useState<Product | null>(null)
  const [q, setQ] = useState('')
  const [filterCat, setFilterCat] = useState('')
  const [visibility, setVisibility] = useState('')
  const [params, setParams] = useSearchParams()

  const reload = load
  useEffect(() => { if (!cat) void load() }, [cat, load])

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return (cat?.products ?? []).filter((p) => (!filterCat || p.category_id === filterCat) && (!visibility || (visibility === 'visible') === p.active) && (!needle || p.name.toLowerCase().includes(needle)))
  }, [cat, q, filterCat, visibility])

  // viene del botón "Nuevo producto" de Inventario
  useEffect(() => {
    if (cat && params.get('nuevo') === '1') {
      setEditing(blankProduct(cat))
      setParams({}, { replace: true })
    }
  }, [cat, params, setParams])

  if (!cat) return <Spinner label="Cargando productos…" />
  const blank = () => blankProduct(cat)

  return (
    <div className="flex flex-col gap-5">
      <PageHead title="Productos" count={cat.products.length}>
        <PrimaryBtn onClick={() => setEditing(blank())}><Plus size={18} /> Nuevo producto</PrimaryBtn>
      </PageHead>
      <Toolbar>
        <SearchInput value={q} onChange={setQ} placeholder="Buscar producto" />
        <FilterSelect label="Categoría" value={filterCat} onChange={setFilterCat}>
          <option value="">Todas las categorías</option>
          {cat.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </FilterSelect>
        <FilterSelect label="Visibilidad" value={visibility} onChange={setVisibility}>
          <option value="">Visibles y ocultos</option>
          <option value="visible">Solo visibles</option>
          <option value="oculto">Solo ocultos</option>
        </FilterSelect>
      </Toolbar>

      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[720px] border-collapse text-[14px]">
          <thead className="bg-[#121214] text-left text-[12px] text-muted">
            <tr><th className="p-3">Producto</th><th className="p-3">Categoría</th><th className="p-3">Precio</th><th className="p-3">Stock</th><th className="p-3">Estado</th></tr>
          </thead>
          <tbody>
            {list.map((p) => {
              const c = cat.categories.find((x) => x.id === p.category_id)
              const stock = p.variants.reduce((s, v) => s + v.stock, 0)
              const low = p.variants.filter((v) => v.stock <= 1).length
              return (
                <tr key={p.id} onClick={() => setEditing(structuredClone(p))} className="cursor-pointer border-t border-line hover:bg-white/5">
                  <td className="p-3">
                    <span className="flex items-center gap-3">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded bg-[#1a1a1d] text-[#8a8a92]"><ProductImage src={p.images[0]} kind={c?.kind ?? 'tee'} alt="" artClass="w-4/5" /></span>
                      <span className="flex flex-col"><strong>{p.name}</strong><span className="text-[12px] text-muted">{p.tags.join(' · ')}{p.is_drop ? ' · drop' : ''}</span></span>
                    </span>
                  </td>
                  <td className="p-3 text-[#c4c4ca]">{c?.name}</td>
                  <td className="p-3">{money(p.price)}</td>
                  <td className="p-3">{stock} {low > 0 && <span className="ml-1 text-[12px] text-[#f0d68a]">· {low} tallas por agotarse</span>}</td>
                  <td className="p-3">{p.active ? <span className="text-[#9fe0b8]">Visible</span> : <span className="text-muted">Oculto</span>}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {editing && <Editor key={editing.id} initial={editing} catalog={cat} onClose={() => setEditing(null)} onSaved={async () => { await reload(); setEditing(null) }} />}
    </div>
  )
}

function Editor({ initial, catalog, onClose, onSaved }: { initial: Product; catalog: Catalog; onClose: () => void; onSaved: () => Promise<void> }) {
  const [p, setP] = useState<Product>(initial)
  const [variants, setVariants] = useState<Variant[]>(initial.variants)
  const [removed, setRemoved] = useState<string[]>([])
  const [newColor, setNewColor] = useState({ name: '', hex: '#111113' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const isNew = !catalog.products.some((x) => x.id === initial.id)
  const category = catalog.categories.find((c) => c.id === p.category_id)
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((prev) => ({ ...prev, [k]: v }))

  const addColor = () => {
    if (!newColor.name.trim()) return
    const sizes = SIZES[category?.size_type ?? 'apparel']
    const fresh = sizes
      .filter((s) => !variants.some((v) => v.color_name === newColor.name && v.size === s))
      .map((size) => ({ id: crypto.randomUUID(), product_id: p.id, color_name: newColor.name.trim(), color_hex: newColor.hex, size, stock: 0, sku: null }))
    setVariants([...variants, ...fresh])
    setNewColor({ name: '', hex: '#111113' })
  }

  const upload = async (files: FileList | null) => {
    if (!files?.length) return
    setBusy(true)
    try {
      const urls = await Promise.all([...files].map(adminUploadImage))
      set('images', [...p.images, ...urls])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo subir la foto')
    }
    setBusy(false)
  }

  const save = async () => {
    setError('')
    if (p.name.trim().length < 3) return setError('Escribe el nombre.')
    if (p.price <= 0) return setError('Escribe el precio.')
    if (variants.length === 0) return setError('Agrega al menos un color con tallas.')
    setBusy(true)
    try {
      const { variants: _v, ...row } = { ...p, slug: p.slug || slugify(p.name) }
      void _v
      await adminSaveProduct(row)
      await adminSaveVariants(p.id, variants, removed)
      await onSaved()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar')
      setBusy(false)
    }
  }

  const colors = [...new Set(variants.map((v) => v.color_name))]
  const label = 'flex flex-col gap-1 text-[12px] text-muted'

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={isNew ? 'Nuevo producto' : `Editar ${initial.name}`}>
      <button aria-label="Cerrar" className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="absolute inset-y-0 right-0 flex w-full max-w-[680px] flex-col gap-5 overflow-y-auto bg-[#0f0f11] p-6">
        <div className="flex items-center justify-between">
          <h2 className="m-0 font-display text-[30px] uppercase">{isNew ? 'Nuevo producto' : 'Editar producto'}</h2>
          <button aria-label="Cerrar" className="flex h-11 w-11 items-center justify-center" onClick={onClose}><X /></button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className={`${label} sm:col-span-2`}>Nombre<input className={inputCls} value={p.name} onChange={(e) => set('name', e.target.value)} /></label>
          <label className={label}>Categoría
            <select className={inputCls} value={p.category_id} onChange={(e) => setP({ ...p, category_id: e.target.value, subcategory_id: null })}>
              {catalog.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className={label}>Subcategoría
            <select className={inputCls} value={p.subcategory_id ?? ''} onChange={(e) => set('subcategory_id', e.target.value || null)}>
              <option value="">—</option>
              {category?.subcategories.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          <label className={label}>Precio (COP)<input className={inputCls} inputMode="numeric" value={p.price || ''} onChange={(e) => set('price', Number(e.target.value.replace(/\D/g, '')) || 0)} /></label>
          <label className={label}>Costo por unidad (lo que te cuesta, para el margen)<input className={inputCls} inputMode="numeric" value={p.cost ?? ''} onChange={(e) => set('cost', Number(e.target.value.replace(/\D/g, '')) || null)} /></label>
          <label className={label}>Margen<span className="flex h-[50px] items-center text-[15px] font-bold text-silver">{p.cost && p.price ? `${money(p.price - p.cost)} · ${Math.round(((p.price - p.cost) / p.price) * 100)}%` : '—'}</span></label>
          <label className={label}>Precio antes (opcional, para ofertas)<input className={inputCls} inputMode="numeric" value={p.compare_at_price ?? ''} onChange={(e) => set('compare_at_price', Number(e.target.value.replace(/\D/g, '')) || null)} /></label>
          <label className={label}>Género
            <select className={inputCls} value={p.gender} onChange={(e) => set('gender', e.target.value as Product['gender'])}>
              <option value="unisex">Unisex</option><option value="hombre">Hombre</option><option value="mujer">Mujer</option>
            </select>
          </label>
          <label className={label}>Puesto en "Lo más vendido" (1-4, opcional)<input className={inputCls} inputMode="numeric" value={p.best_rank ?? ''} onChange={(e) => set('best_rank', Number(e.target.value) || null)} /></label>
          <label className={`${label} sm:col-span-2`}>Descripción<textarea rows={3} className={`${inputCls} h-auto py-3`} value={p.description} onChange={(e) => set('description', e.target.value)} /></label>
          <label className={`${label} sm:col-span-2`}>Material<input className={inputCls} value={p.material ?? ''} onChange={(e) => set('material', e.target.value || null)} /></label>
        </div>

        <div className="flex flex-wrap gap-2">
          {TAGS.map((t) => {
            const on = p.tags.includes(t)
            return (
              <button key={t} aria-pressed={on} onClick={() => set('tags', on ? p.tags.filter((x) => x !== t) : [...p.tags, t])} className={`h-10 rounded-lg border px-3 text-[13px] font-bold uppercase ${on ? 'border-silver bg-silver text-ink' : 'border-line-2'}`}>{t}</button>
            )
          })}
          <button aria-pressed={p.is_drop} onClick={() => set('is_drop', !p.is_drop)} className={`h-10 rounded-lg border px-3 text-[13px] font-bold ${p.is_drop ? 'border-silver bg-silver text-ink' : 'border-line-2'}`}>EN EL DROP (inicio)</button>
          <button aria-pressed={p.active} onClick={() => set('active', !p.active)} className={`h-10 rounded-lg border px-3 text-[13px] font-bold ${p.active ? 'border-[#9fe0b8] text-[#9fe0b8]' : 'border-line-2 text-muted'}`}>{p.active ? 'VISIBLE EN TIENDA' : 'OCULTO'}</button>
        </div>
        {p.is_drop && (
          <label className={label}>Título del drop en 3 líneas, separadas por | (ej: Runner|Burbuja|Plata.)<input className={inputCls} value={p.drop_headline ?? ''} onChange={(e) => set('drop_headline', e.target.value || null)} /></label>
        )}

        <div className="flex flex-col gap-2">
          <span className="text-[12px] font-extrabold tracking-[0.12em] text-muted">FOTOS</span>
          <div className="flex flex-wrap gap-2.5">
            {p.images.map((src, i) => (
              <div key={src} className="relative h-24 w-24 overflow-hidden rounded-lg border border-line">
                <img src={src} alt={`Foto ${i + 1}`} className="h-full w-full object-cover" />
                <button aria-label="Quitar foto" onClick={() => set('images', p.images.filter((x) => x !== src))} className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-black/70"><X size={14} /></button>
              </div>
            ))}
            <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-line-2 text-[12px] text-muted hover:border-silver">
              <ImagePlus size={20} /> Subir
              <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => upload(e.target.files)} />
            </label>
          </div>
          <span className="text-[12px] text-muted">La primera foto es la principal. Usa fotos propias de la prenda.</span>
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-[12px] font-extrabold tracking-[0.12em] text-muted">COLORES, TALLAS E INVENTARIO</span>
          {colors.map((cname) => (
            <div key={cname} className="flex flex-col gap-2 rounded-lg border border-line p-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-bold"><span className="h-5 w-5 rounded-full border border-line-2" style={{ background: variants.find((v) => v.color_name === cname)?.color_hex }} />{cname}</span>
                <button
                  onClick={() => { setRemoved([...removed, ...variants.filter((v) => v.color_name === cname && initial.variants.some((iv) => iv.id === v.id)).map((v) => v.id)]); setVariants(variants.filter((v) => v.color_name !== cname)) }}
                  className="flex h-9 items-center gap-1 text-[12px] text-[#ff8a8a]"
                ><Trash2 size={14} /> Quitar color</button>
              </div>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                {variants.filter((v) => v.color_name === cname).map((v) => (
                  <label key={v.id} className="flex flex-col items-center gap-1 text-[12px] font-bold">
                    {v.size}
                    <input
                      inputMode="numeric"
                      aria-label={`Stock ${cname} talla ${v.size}`}
                      value={v.stock}
                      onChange={(e) => setVariants(variants.map((x) => (x.id === v.id ? { ...x, stock: Number(e.target.value.replace(/\D/g, '')) || 0 } : x)))}
                      className={`h-10 w-full rounded-md border bg-[#121214] text-center text-[14px] ${v.stock === 0 ? 'border-[#5a2a2a]' : 'border-line-2'}`}
                    />
                  </label>
                ))}
              </div>
            </div>
          ))}
          <div className="flex flex-wrap items-end gap-2">
            <label className={label}>Nuevo color<input className={`${inputCls} h-11`} value={newColor.name} onChange={(e) => setNewColor({ ...newColor, name: e.target.value })} placeholder="Ej: Negro" /></label>
            <label className={label}>Tono<input type="color" className="h-11 w-14 rounded-lg border border-line-2 bg-transparent" value={newColor.hex} onChange={(e) => setNewColor({ ...newColor, hex: e.target.value })} /></label>
            <button onClick={addColor} className="flex h-11 items-center gap-1.5 rounded-lg border border-silver px-3 text-[13px] font-bold"><Plus size={16} /> Agregar con todas las tallas</button>
          </div>
        </div>

        {error && <p role="alert" className="m-0 rounded-lg bg-[#3a1416] p-3 text-[13px] font-bold text-[#ffb3b3]">{error}</p>}
        <div className="sticky -bottom-6 -mx-6 mt-auto flex gap-2 border-t border-line bg-[#0f0f11] px-6 pb-6 pt-4">
          <button disabled={busy} onClick={save} className="h-12 flex-1 rounded-lg bg-chrome font-extrabold tracking-[0.06em] disabled:opacity-50">{busy ? 'GUARDANDO…' : 'GUARDAR'}</button>
          <button onClick={onClose} className="h-12 rounded-lg border border-line-2 px-5 font-bold">Cancelar</button>
        </div>
      </div>
    </div>
  )
}
