import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Check, PackagePlus, Plus } from 'lucide-react'
import { adminAdjustStock, adminListMovements } from '@/lib/api'
import { Spinner } from '@/components/ui'
import type { InventoryMovement } from '@/lib/types'
import { useAdminCatalog, variantLabel } from './adminStore'
import { ErrorNote, FilterSelect, PageHead, SearchInput, Table, Toolbar } from './ui'

const REASON: Record<InventoryMovement['reason'], string> = { venta: 'Venta', devolucion: 'Devolución', compra: 'Compra', ajuste: 'Ajuste' }

export default function Inventory() {
  const { data: cat, load } = useAdminCatalog()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'movimientos' ? 'movimientos' : 'stock'
  const filtro = params.get('filtro') ?? ''
  const [q, setQ] = useState('')
  const [catId, setCatId] = useState('')
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [saved, setSaved] = useState<Record<string, boolean>>({})
  const [error, setError] = useState('')
  const [movs, setMovs] = useState<InventoryMovement[] | null>(null)

  useEffect(() => { if (!cat) void load() }, [cat, load])
  useEffect(() => { if (tab === 'movimientos') void adminListMovements(300).then(setMovs) }, [tab])

  const rows = useMemo(() => {
    if (!cat) return []
    const needle = q.trim().toLowerCase()
    return cat.products
      .filter((p) => (!catId || p.category_id === catId) && (!needle || p.name.toLowerCase().includes(needle)))
      .flatMap((p) => p.variants.map((v) => ({ p, v })))
      .filter(({ v }) => (filtro === 'agotado' ? v.stock <= 0 : filtro === 'bajo' ? v.stock <= 2 : true))
  }, [cat, q, catId, filtro])

  if (!cat) return <Spinner label="Cargando inventario…" />

  const save = async (variantId: string, current: number) => {
    const raw = drafts[variantId]
    if (raw === undefined) return
    const next = Number(raw.replace(/\D/g, ''))
    if (Number.isNaN(next) || next === current) { setDrafts((d) => { const n = { ...d }; delete n[variantId]; return n }); return }
    setError('')
    try {
      await adminAdjustStock(variantId, next, 'Ajuste desde inventario')
      await load()
      setDrafts((d) => { const n = { ...d }; delete n[variantId]; return n })
      setSaved((s) => ({ ...s, [variantId]: true }))
      setTimeout(() => setSaved((s) => ({ ...s, [variantId]: false })), 1500)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo ajustar')
    }
  }

  const total = rows.reduce((s, r) => s + r.v.stock, 0)
  const tabCls = (on: boolean) => `h-10 rounded-lg px-4 text-[13px] font-bold ${on ? 'bg-silver text-ink' : 'border border-line-2'}`
  const setParam = (k: string, v: string) => { const n = new URLSearchParams(params); if (v) n.set(k, v); else n.delete(k); setParams(n, { replace: true }) }

  return (
    <div className="flex flex-col gap-5">
      <PageHead title="Inventario" count={tab === 'stock' ? `${rows.length} tallas · ${total} und` : undefined}>
        <button className={tabCls(tab === 'stock')} onClick={() => setParam('tab', '')}>Stock</button>
        <button className={tabCls(tab === 'movimientos')} onClick={() => setParam('tab', 'movimientos')}>Movimientos</button>
        <Link to="/admin/compras?nueva=1" className="flex h-10 items-center gap-2 rounded-lg border border-line-2 px-4 text-[13px] font-bold hover:border-silver"><PackagePlus size={16} /> Entrada de mercancía</Link>
        <Link to="/admin/productos?nuevo=1" className="flex h-10 items-center gap-2 rounded-lg bg-chrome px-4 text-[13px] font-extrabold"><Plus size={16} /> Nuevo producto</Link>
      </PageHead>
      <ErrorNote>{error}</ErrorNote>

      {tab === 'stock' ? (
        <>
          <Toolbar>
            <SearchInput value={q} onChange={setQ} placeholder="Buscar producto" />
            <FilterSelect label="Categoría" value={catId} onChange={setCatId}>
              <option value="">Todas las categorías</option>
              {cat.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </FilterSelect>
            <FilterSelect label="Estado de stock" value={filtro} onChange={(v) => setParam('filtro', v)}>
              <option value="">Todo el stock</option>
              <option value="bajo">Por agotarse (≤ 2)</option>
              <option value="agotado">Agotado</option>
            </FilterSelect>
          </Toolbar>
          <p className="m-0 text-[13px] text-muted">Escribe la cantidad real y presiona Enter: queda registrado como ajuste. Para mercancía nueva usa <strong className="text-silver">Compras</strong>.</p>
          <Table head={['Producto', 'Color', 'Talla', 'SKU', 'Stock']} minW={680}>
            {rows.map(({ p, v }) => {
              const draft = drafts[v.id]
              return (
                <tr key={v.id} className="border-t border-line">
                  <td className="p-3 font-bold">{p.name}{!p.active && <span className="ml-2 text-[11px] text-muted">(oculto)</span>}</td>
                  <td className="p-3"><span className="flex items-center gap-2"><span className="h-4 w-4 rounded-full border border-line-2" style={{ background: v.color_hex }} />{v.color_name}</span></td>
                  <td className="p-3">{v.size}</td>
                  <td className="p-3 text-[12px] text-muted">{v.sku ?? '—'}</td>
                  <td className="p-3">
                    <span className="flex items-center gap-2">
                      <input
                        aria-label={`Stock ${p.name} ${v.color_name} ${v.size}`}
                        inputMode="numeric"
                        value={draft ?? String(v.stock)}
                        onChange={(e) => setDrafts({ ...drafts, [v.id]: e.target.value })}
                        onBlur={() => void save(v.id, v.stock)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
                        className={`h-10 w-20 rounded-md border bg-[#121214] text-center text-[14px] font-bold ${v.stock <= 0 ? 'border-[#7a2a2a] text-[#ff8a8a]' : v.stock <= 2 ? 'border-[#6a5a20] text-[#f0d68a]' : 'border-line-2'}`}
                      />
                      {saved[v.id] && <Check size={16} className="text-[#9fe0b8]" aria-label="Guardado" />}
                    </span>
                  </td>
                </tr>
              )
            })}
          </Table>
        </>
      ) : !movs ? <Spinner label="Cargando movimientos…" /> : (
        <Table head={['Fecha', 'Producto', 'Movimiento', 'Cantidad', 'Referencia']} minW={680}>
          {movs.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-muted">Aún no hay movimientos.</td></tr>}
          {movs.map((m) => (
            <tr key={m.id} className="border-t border-line">
              <td className="p-3 text-[13px] text-muted">{new Date(m.created_at).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' })}</td>
              <td className="p-3">{variantLabel(cat, m.variant_id)?.label ?? 'Producto eliminado'}</td>
              <td className="p-3">{REASON[m.reason]}{m.note ? <span className="text-muted"> · {m.note}</span> : ''}</td>
              <td className={`p-3 font-extrabold ${m.delta > 0 ? 'text-[#9fe0b8]' : 'text-[#ff8a8a]'}`}>{m.delta > 0 ? `+${m.delta}` : m.delta}</td>
              <td className="p-3 text-[13px]">{m.ref ?? '—'}</td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  )
}
