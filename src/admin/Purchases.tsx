import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ImagePlus, PackageCheck, Plus, Trash2, X } from 'lucide-react'
import {
  adminCancelPurchase, adminDeleteSupplier, adminListPurchases, adminListSuppliers, adminReceivePurchase, adminSaveProduct, adminSavePurchase, adminSaveSupplier, adminUploadImage, newPurchase,
} from '@/lib/api'
import { money } from '@/lib/format'
import { Spinner } from '@/components/ui'
import type { Purchase, Supplier } from '@/lib/types'
import type { Catalog } from '@/lib/api'
import { useAdminCatalog, variantLabel } from './adminStore'
import { Drawer, Empty, ErrorNote, GhostBtn, Label, MoneyInput, PageHead, PrimaryBtn, Table, aInput, thousands } from './ui'

const STATUS: Record<Purchase['status'], string> = { borrador: 'Borrador', recibida: 'Recibida', anulada: 'Anulada' }
const TONE: Record<Purchase['status'], string> = { borrador: 'bg-[#3a2e10] text-[#f0d68a]', recibida: 'bg-[#123222] text-[#9fe0b8]', anulada: 'bg-[#2a2a30] text-muted' }

export default function Purchases() {
  const { data: cat, load } = useAdminCatalog()
  const [purchases, setPurchases] = useState<Purchase[] | null>(null)
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [editing, setEditing] = useState<Purchase | null>(null)
  const [supEditing, setSupEditing] = useState<Supplier | null>(null)
  const [tab, setTab] = useState<'compras' | 'proveedores'>('compras')
  const [params, setParams] = useSearchParams()
  useEffect(() => {
    if (params.get('nueva') === '1') { setEditing(newPurchase()); setParams({}, { replace: true }) }
  }, [params, setParams])

  const reload = async () => {
    const [p, s] = await Promise.all([adminListPurchases(), adminListSuppliers()])
    setPurchases([...p])
    setSuppliers([...s])
  }
  useEffect(() => { void reload(); if (!cat) void load() }, [cat, load])

  if (!purchases || !cat) return <Spinner label="Cargando compras…" />
  const supName = (id: string | null) => suppliers.find((s) => s.id === id)?.name ?? 'Sin proveedor'
  const tabCls = (on: boolean) => `h-10 rounded-lg px-4 text-[13px] font-bold ${on ? 'bg-silver text-ink' : 'border border-line-2'}`

  return (
    <div className="flex flex-col gap-5">
      <PageHead title="Compras">
        <button className={tabCls(tab === 'compras')} onClick={() => setTab('compras')}>Compras</button>
        <button className={tabCls(tab === 'proveedores')} onClick={() => setTab('proveedores')}>Proveedores</button>
        {tab === 'compras'
          ? <PrimaryBtn onClick={() => setEditing(newPurchase())}><Plus size={18} /> Nueva compra</PrimaryBtn>
          : <PrimaryBtn onClick={() => setSupEditing({ id: crypto.randomUUID(), name: '', contact: '', phone: '', notes: '' })}><Plus size={18} /> Nuevo proveedor</PrimaryBtn>}
      </PageHead>
      <p className="m-0 text-[13px] text-muted">
        Registra la mercancía que te llega del proveedor. Mientras está en <strong className="text-silver">borrador</strong> puedes editarla; al darle <strong className="text-silver">Recibir mercancía</strong> se suma al inventario.
      </p>

      {tab === 'compras' ? (
        purchases.length === 0 ? <Empty>Aún no has registrado compras.</Empty> : (
          <Table head={['Código', 'Proveedor', 'Fecha', 'Unidades', 'Costo total', 'Estado']}>
            {purchases.map((p) => (
              <tr key={p.id} onClick={() => setEditing(structuredClone(p))} className="cursor-pointer border-t border-line hover:bg-white/5">
                <td className="p-3 font-bold">{p.code}</td>
                <td className="p-3">{supName(p.supplier_id)}</td>
                <td className="p-3 text-[13px]">{p.ordered_at}</td>
                <td className="p-3">{p.items.reduce((s, i) => s + i.qty, 0)}</td>
                <td className="p-3">{money(p.items.reduce((s, i) => s + i.qty * i.unit_cost, 0))}</td>
                <td className="p-3"><span className={`rounded px-2 py-0.5 text-[12px] font-bold ${TONE[p.status]}`}>{STATUS[p.status]}</span></td>
              </tr>
            ))}
          </Table>
        )
      ) : suppliers.length === 0 ? <Empty>Aún no hay proveedores.</Empty> : (
        <Table head={['Proveedor', 'Contacto', 'Teléfono', 'Notas']}>
          {suppliers.map((s) => (
            <tr key={s.id} onClick={() => setSupEditing({ ...s })} className="cursor-pointer border-t border-line hover:bg-white/5">
              <td className="p-3 font-bold">{s.name}</td><td className="p-3">{s.contact}</td><td className="p-3">{s.phone}</td><td className="p-3 text-muted">{s.notes}</td>
            </tr>
          ))}
        </Table>
      )}

      {editing && <PurchaseEditor key={editing.id} initial={editing} suppliers={suppliers} cat={cat} onCatalogChange={load} exists={purchases.some((x) => x.id === editing.id)} onClose={() => setEditing(null)} onDone={async () => { await reload(); await load(); setEditing(null) }} />}
      {supEditing && (
        <SupplierEditor
          s={supEditing}
          onClose={() => setSupEditing(null)}
          onDone={async () => { await reload(); setSupEditing(null) }}
        />
      )}
    </div>
  )
}

function SupplierEditor({ s, onClose, onDone }: { s: Supplier; onClose: () => void; onDone: () => Promise<void> }) {
  const [f, setF] = useState(s)
  const [error, setError] = useState('')
  const save = async () => {
    if (f.name.trim().length < 2) return setError('Escribe el nombre.')
    try { await adminSaveSupplier(f); await onDone() } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo guardar') }
  }
  const del = async () => {
    if (!window.confirm(`¿Borrar ${f.name}?`)) return
    try { await adminDeleteSupplier(f.id); await onDone() } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo borrar') }
  }
  return (
    <Drawer title={s.name ? 'Editar proveedor' : 'Nuevo proveedor'} onClose={onClose} footer={<><PrimaryBtn onClick={save}>Guardar</PrimaryBtn>{s.name && <GhostBtn danger onClick={del}>Borrar</GhostBtn>}</>}>
      <Label text="Nombre"><input className={aInput} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Label>
      <Label text="Contacto"><input className={aInput} value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} /></Label>
      <Label text="Teléfono / WhatsApp"><input className={aInput} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Label>
      <Label text="Notas"><textarea rows={3} className={`${aInput} h-auto py-2`} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></Label>
      <ErrorNote>{error}</ErrorNote>
    </Drawer>
  )
}

function PurchaseEditor({ initial, suppliers, cat, exists, onClose, onDone, onCatalogChange }: { initial: Purchase; suppliers: Supplier[]; cat: Catalog; exists: boolean; onClose: () => void; onDone: () => Promise<void>; onCatalogChange: () => Promise<void> }) {
  const [p, setP] = useState<Purchase>(initial)
  const [pick, setPick] = useState({ productId: '', variantId: '', qty: '1', cost: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const editable = p.status === 'borrador'
  const product = cat.products.find((x) => x.id === pick.productId)
  const [uploading, setUploading] = useState(false)

  /** Las fotos se guardan directo en el producto: son las mismas que ve el cliente en la tienda. */
  const savePhotos = async (images: string[]) => {
    if (!product) return
    const { variants: _v, ...row } = product
    void _v
    await adminSaveProduct({ ...row, images })
    await onCatalogChange()
  }
  const uploadPhotos = async (files: FileList | null) => {
    if (!product || !files?.length) return
    setUploading(true)
    setError('')
    try {
      const urls = await Promise.all([...files].map(adminUploadImage))
      await savePhotos([...product.images, ...urls])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron subir las fotos')
    }
    setUploading(false)
  }
  const total = p.items.reduce((s, i) => s + i.qty * i.unit_cost, 0)
  
  const productOptions = useMemo(() => [...cat.products].sort((a, b) => a.name.localeCompare(b.name)), [cat])

  const addLine = () => {
    const qty = Number(pick.qty)
    if (!pick.variantId || !qty || qty < 1) return setError('Elige producto, talla y cantidad.')
    setError('')
    const cost = Number(pick.cost.replace(/\D/g, '')) || product?.cost || 0
    const existing = p.items.find((i) => i.variant_id === pick.variantId)
    setP({
      ...p,
      items: existing
        ? p.items.map((i) => (i === existing ? { ...i, qty: i.qty + qty, unit_cost: cost } : i))
        : [...p.items, { id: crypto.randomUUID(), purchase_id: p.id, variant_id: pick.variantId, qty, unit_cost: cost }],
    })
    setPick({ ...pick, variantId: '', qty: '1' })
  }

  /** Agrega todas las tallas del color elegido con la misma cantidad */
  const addAllSizes = () => {
    if (!product) return
    const color = product.variants.find((v) => v.id === pick.variantId)?.color_name ?? product.variants[0]?.color_name
    const qty = Number(pick.qty) || 1
    const cost = Number(pick.cost.replace(/\D/g, '')) || product.cost || 0
    const fresh = product.variants.filter((v) => v.color_name === color && !p.items.some((i) => i.variant_id === v.id))
    setP({ ...p, items: [...p.items, ...fresh.map((v) => ({ id: crypto.randomUUID(), purchase_id: p.id, variant_id: v.id, qty, unit_cost: cost }))] })
  }

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try { await fn(); await onDone() } catch (e) { setError(e instanceof Error ? e.message : 'Algo falló'); setBusy(false) }
  }

  return (
    <Drawer
      wide
      title={exists ? `Compra ${p.code}` : 'Nueva compra'}
      onClose={onClose}
      footer={editable ? (
        <>
          <PrimaryBtn disabled={busy || p.items.length === 0} onClick={() => run(async () => { await adminSavePurchase(p); await adminReceivePurchase(p.id) })}>
            <PackageCheck size={18} /> Recibir mercancía
          </PrimaryBtn>
          <GhostBtn disabled={busy} onClick={() => run(() => adminSavePurchase(p))}>Guardar borrador</GhostBtn>
          {exists && <GhostBtn danger disabled={busy} onClick={() => window.confirm('¿Anular esta compra?') && run(() => adminCancelPurchase(p.id))}>Anular</GhostBtn>}
        </>
      ) : undefined}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <Label text="Proveedor">
          <select disabled={!editable} className={aInput} value={p.supplier_id ?? ''} onChange={(e) => setP({ ...p, supplier_id: e.target.value || null })}>
            <option value="">Sin proveedor</option>
            {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </Label>
        <Label text="Fecha"><input disabled={!editable} type="date" className={aInput} value={p.ordered_at} onChange={(e) => setP({ ...p, ordered_at: e.target.value })} /></Label>
        <Label text="Factura / remisión"><input disabled={!editable} className={aInput} value={p.invoice_ref ?? ''} onChange={(e) => setP({ ...p, invoice_ref: e.target.value || null })} /></Label>
      </div>
      <Label text="Notas"><input disabled={!editable} className={aInput} value={p.notes ?? ''} onChange={(e) => setP({ ...p, notes: e.target.value || null })} /></Label>

      {editable && (
        <div className="flex flex-col gap-2.5 rounded-xl border border-line p-4">
          <span className="text-[12px] font-extrabold tracking-[0.12em] text-muted">AGREGAR PRODUCTOS</span>
          <div className="grid gap-2 sm:grid-cols-[2fr_1.4fr_0.7fr_1fr]">
            <Label text="Producto">
              <select className={aInput} value={pick.productId} onChange={(e) => setPick({ ...pick, productId: e.target.value, variantId: '' })}>
                <option value="">Elige</option>
                {productOptions.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
            </Label>
            <Label text="Color · talla">
              <select className={aInput} value={pick.variantId} onChange={(e) => setPick({ ...pick, variantId: e.target.value })} disabled={!product}>
                <option value="">Elige</option>
                {product?.variants.map((v) => <option key={v.id} value={v.id}>{v.color_name} · {v.size} (hay {v.stock})</option>)}
              </select>
            </Label>
            <Label text="Cantidad"><input className={aInput} inputMode="numeric" value={pick.qty} onChange={(e) => setPick({ ...pick, qty: e.target.value.replace(/\D/g, '') })} /></Label>
            <Label text="Costo unitario"><MoneyInput placeholder={product?.cost ? thousands(product.cost) : '0'} value={pick.cost ? Number(pick.cost) : null} onChange={(n) => setPick({ ...pick, cost: n ? String(n) : '' })} /></Label>
          </div>
          <div className="flex flex-wrap gap-2">
            <GhostBtn onClick={addLine}><Plus size={16} /> Agregar</GhostBtn>
            <GhostBtn onClick={addAllSizes} disabled={!product}>Agregar todas las tallas de ese color</GhostBtn>
          </div>
          <div className="mt-2 flex flex-col gap-2 border-t border-line pt-3">
            <span className="flex items-center gap-2 text-[12px] font-extrabold tracking-[0.12em] text-muted"><ImagePlus size={14} /> FOTOS DEL PRODUCTO</span>
            {!product ? (
              <p className="m-0 rounded-lg border border-dashed border-line-2 p-4 text-[13px] text-muted">Elige el producto arriba y aquí le subes las fotos. Las mismas fotos salen en la tienda.</p>
            ) : (
              <>
              <span className="text-[12px] text-muted">{product.name} · la primera es la foto principal en la tienda</span>
              <div className="flex flex-wrap gap-2">
                {product.images.map((src, i) => (
                  <div key={src} className="relative h-20 w-20 overflow-hidden rounded-lg border border-line">
                    <img src={src} alt={`Foto ${i + 1} de ${product.name}`} className="h-full w-full object-cover" />
                    {i === 0 && <span className="absolute bottom-0 left-0 right-0 bg-black/70 text-center text-[10px] font-bold">PRINCIPAL</span>}
                    <button aria-label="Quitar foto" onClick={() => void savePhotos(product.images.filter((x) => x !== src))} className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/70"><X size={12} /></button>
                  </div>
                ))}
                <label className={`flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-line-2 text-[11px] text-muted hover:border-silver ${uploading ? 'pointer-events-none opacity-50' : ''}`}>
                  <ImagePlus size={18} /> {uploading ? 'Subiendo…' : 'Subir fotos'}
                  <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { void uploadPhotos(e.target.files); e.target.value = '' }} />
                </label>
              </div>
              </>
            )}
          </div>
        </div>
      )}

      {p.items.length === 0 ? <Empty>Sin productos todavía.</Empty> : (
        <Table head={['Producto', 'Cantidad', 'Costo unit.', 'Subtotal', '']} minW={560}>
          {p.items.map((i) => (
            <tr key={i.id} className="border-t border-line">
              <td className="p-3">{variantLabel(cat, i.variant_id)?.label ?? 'Variante eliminada'}</td>
              <td className="p-3">
                {editable ? (
                  <input aria-label="Cantidad" inputMode="numeric" className="h-10 w-16 rounded-md border border-line-2 bg-[#121214] text-center" value={i.qty}
                    onChange={(e) => setP({ ...p, items: p.items.map((x) => (x.id === i.id ? { ...x, qty: Math.max(1, Number(e.target.value.replace(/\D/g, '')) || 1) } : x)) })} />
                ) : i.qty}
              </td>
              <td className="p-3">
                {editable ? (
                  <MoneyInput label="Costo unitario" className="h-10 w-32 rounded-md border border-line-2 bg-[#121214] px-2" value={i.unit_cost}
                    onChange={(n) => setP({ ...p, items: p.items.map((x) => (x.id === i.id ? { ...x, unit_cost: n ?? 0 } : x)) })} />
                ) : money(i.unit_cost)}
              </td>
              <td className="p-3 font-bold">{money(i.qty * i.unit_cost)}</td>
              <td className="p-3">{editable && <button aria-label="Quitar" className="flex h-9 w-9 items-center justify-center text-[#ff8a8a]" onClick={() => setP({ ...p, items: p.items.filter((x) => x.id !== i.id) })}><Trash2 size={16} /></button>}</td>
            </tr>
          ))}
        </Table>
      )}
      <div className="flex justify-between text-[16px] font-extrabold"><span>Total de la compra</span><span>{money(total)}</span></div>
      <ErrorNote>{error}</ErrorNote>
    </Drawer>
  )
}
