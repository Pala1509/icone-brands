import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { ProductCard } from '@/components/ProductCard'
import { ShopHero } from '@/components/ShopHero'
import { colorsOf, useCatalog } from '@/store/catalog'
import type { Product } from '@/lib/types'

const FILTER_TITLES: Record<string, string> = { nuevo: 'Lo nuevo', 'mas-vendido': 'Más vendido', ofertas: 'Ofertas' }

export default function Shop() {
  const { categories = [], products = [], collections = [], settings } = useCatalog()
  const { categoria, sub, slug: collectionSlug } = useParams()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const [filtersOpen, setFiltersOpen] = useState(false)

  const category = categories.find((c) => c.slug === categoria)
  const subcategory = category?.subcategories.find((s) => s.slug === sub)
  const collection = collections.find((c) => c.slug === collectionSlug)
  const filtro = params.get('filtro') ?? ''
  const genero = params.get('genero') ?? ''
  const talla = params.get('talla') ?? ''
  const color = params.get('color') ?? ''
  const q = params.get('q') ?? ''
  const orden = params.get('orden') ?? 'relevancia'
  const min = Number(params.get('min') ?? '') || 0
  const max = Number(params.get('max') ?? '') || 0

  const setParam = (k: string, v: string) => {
    const next = new URLSearchParams(params)
    if (v) next.set(k, v)
    else next.delete(k)
    setParams(next, { replace: true })
  }

  // productos del "ámbito" (categoría / colección / todo) antes de filtros finos
  const scope = useMemo(() => {
    let list: Product[] = products
    if (collection) list = collection.product_ids.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p)
    if (category) list = list.filter((p) => p.category_id === category.id)
    if (filtro === 'nuevo') list = list.filter((p) => p.tags.includes('nuevo'))
    if (filtro === 'mas-vendido') list = list.filter((p) => p.best_rank != null || p.tags.includes('top'))
    if (filtro === 'ofertas') list = list.filter((p) => p.compare_at_price != null || p.tags.includes('oferta'))
    return list
  }, [products, collection, category, filtro])

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    let list = scope.filter((p) => {
      if (subcategory && p.subcategory_id !== subcategory.id) return false
      if (genero && p.gender !== genero && p.gender !== 'unisex') return false
      if (talla && !p.variants.some((v) => v.size === talla && v.stock > 0)) return false
      if (color && !p.variants.some((v) => v.color_name === color)) return false
      if (min && p.price < min) return false
      if (max && p.price > max) return false
      if (needle && !`${p.name} ${p.description}`.toLowerCase().includes(needle)) return false
      return true
    })
    if (orden === 'precio-asc') list = [...list].sort((a, b) => a.price - b.price)
    if (orden === 'precio-desc') list = [...list].sort((a, b) => b.price - a.price)
    if (orden === 'nuevo') list = [...list].sort((a, b) => b.created_at.localeCompare(a.created_at))
    if (orden === 'relevancia') list = [...list].sort((a, b) => (a.best_rank ?? 99) - (b.best_rank ?? 99))
    return list
  }, [scope, subcategory, genero, talla, color, min, max, q, orden])

  const sizes = useMemo(() => {
    const set = new Set<string>()
    scope.forEach((p) => p.variants.forEach((v) => set.add(v.size)))
    const order = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', 'Única']
    return [...set].sort((a, b) => (isNaN(+a) || isNaN(+b) ? order.indexOf(a) - order.indexOf(b) : +a - +b))
  }, [scope])
  const colors = useMemo(() => {
    const m = new Map<string, string>()
    scope.forEach((p) => colorsOf(p).forEach((c) => m.set(c.name, c.hex)))
    return [...m.entries()]
  }, [scope])

  const title = collection?.name ?? subcategory?.name ?? category?.name ?? FILTER_TITLES[filtro] ?? (genero ? (genero === 'hombre' ? 'Hombre' : 'Mujer') : 'Tienda')
  const chips: [string, string, () => void][] = []
  if (subcategory) chips.push(['sub', subcategory.name, () => navigate(`/tienda/${category!.slug}?${params}`)])
  if (genero) chips.push(['genero', genero === 'hombre' ? 'Hombre' : 'Mujer', () => setParam('genero', '')])
  if (talla) chips.push(['talla', `Talla ${talla}`, () => setParam('talla', '')])
  if (color) chips.push(['color', color, () => setParam('color', '')])
  if (min || max) chips.push(['precio', 'Precio', () => { const n = new URLSearchParams(params); n.delete('min'); n.delete('max'); setParams(n, { replace: true }) }])
  if (q) chips.push(['q', `“${q}”`, () => setParam('q', '')])

  const chipBtn = (on: boolean) => `border-2 border-ink text-[13px] font-extrabold ${on ? 'bg-ink text-silver' : 'text-ink hover:bg-ink/5'}`
  // botones de categoría sobre el video: finos, tipo píldora con vidrio
  const pill = (on: boolean) =>
    `flex h-9 shrink-0 items-center rounded-full border px-4 text-[11px] font-bold tracking-[0.14em] uppercase backdrop-blur-md transition ${
      on ? 'border-white bg-white text-ink' : 'border-white/25 bg-black/25 text-white/80 hover:border-white/70 hover:text-white'
    }`

  // fondo del encabezado: video o foto de la categoría / colección / tienda
  const media = collection
    ? { key: `col-${collection.id}`, video: null, image: collection.cover_image ?? settings?.hero_image }
    : category
      ? { key: `cat-${category.id}`, video: category.video, image: category.image ?? settings?.hero_image }
      : { key: 'todo', video: settings?.shop_video, image: settings?.hero_image }

  const Filters = (
    <div className="flex flex-col gap-7">
      {category && (
        <div className="flex flex-col gap-2">
          <span className="text-[12px] font-extrabold tracking-[0.14em]">SUBCATEGORÍA</span>
          <Link to={`/tienda/${category.slug}?${params}`} className={`flex min-h-11 items-center justify-between px-3.5 ${chipBtn(!subcategory)}`}>
            Ver todo <span className="opacity-55">{scope.length}</span>
          </Link>
          {category.subcategories.map((s) => (
            <Link key={s.id} to={`/tienda/${category.slug}/${s.slug}?${params}`} className={`flex min-h-11 items-center justify-between px-3.5 ${chipBtn(subcategory?.id === s.id)}`}>
              {s.name} <span className="opacity-55">{scope.filter((p) => p.subcategory_id === s.id).length}</span>
            </Link>
          ))}
        </div>
      )}
      <div className="flex flex-col gap-2">
        <span className="text-[12px] font-extrabold tracking-[0.14em]">GÉNERO</span>
        <div className="flex flex-wrap gap-1.5">
          {[['', 'Todos'], ['hombre', 'Hombre'], ['mujer', 'Mujer']].map(([v, l]) => (
            <button key={l} onClick={() => setParam('genero', v)} className={`h-11 px-3.5 ${chipBtn(genero === v)}`}>{l}</button>
          ))}
        </div>
      </div>
      {sizes.length > 1 && (
        <div className="flex flex-col gap-2">
          <span className="text-[12px] font-extrabold tracking-[0.14em]">TALLA</span>
          <div className="grid grid-cols-4 gap-1.5">
            {sizes.map((z) => (
              <button key={z} onClick={() => setParam('talla', talla === z ? '' : z)} className={`h-11 ${chipBtn(talla === z)}`}>{z}</button>
            ))}
          </div>
        </div>
      )}
      {colors.length > 1 && (
        <div className="flex flex-col gap-2">
          <span className="text-[12px] font-extrabold tracking-[0.14em]">COLOR</span>
          <div className="flex flex-wrap gap-2">
            {colors.map(([name, hex]) => (
              <button
                key={name}
                title={name}
                aria-label={name}
                aria-pressed={color === name}
                onClick={() => setParam('color', color === name ? '' : name)}
                className={`h-9 w-9 rounded-full border-2 ${color === name ? 'border-ink ring-2 ring-ink ring-offset-2 ring-offset-paper' : 'border-paper-3'}`}
                style={{ background: hex }}
              />
            ))}
          </div>
        </div>
      )}
      <div className="flex flex-col gap-2">
        <span className="text-[12px] font-extrabold tracking-[0.14em]">PRECIO</span>
        <div className="flex gap-2">
          {[['min', 'Desde', min], ['max', 'Hasta', max]].map(([k, l, val]) => (
            <label key={k as string} className="flex min-w-0 flex-1 flex-col gap-1 text-[12px] text-muted-dark">
              {l as string}
              <input
                inputMode="numeric"
                placeholder="$"
                defaultValue={(val as number) || ''}
                onBlur={(e) => setParam(k as string, e.target.value.replace(/\D/g, ''))}
                className="h-11 min-w-0 border-2 border-ink bg-transparent px-2.5 text-[14px]"
              />
            </label>
          ))}
        </div>
      </div>
      <Link to="/combo" className="flex flex-col gap-1.5 bg-ink p-4 text-silver">
        <span className="font-display text-[24px]">ARMA TU COMBO</span>
        <span className="text-[13px] text-[#b9b9c0]">Combina prendas y ahorra →</span>
      </Link>
    </div>
  )

  return (
    <div className="min-h-screen bg-paper text-ink">
      <ShopHero mediaKey={media.key} video={media.video} image={media.image}>
        <div className="mx-auto flex min-h-[380px] max-w-[1320px] flex-col justify-end gap-4 px-4 pb-8 pt-10 sm:min-h-[440px] sm:px-6 lg:min-h-[480px]">
          <nav aria-label="Ruta" className="text-[12px] tracking-[0.04em] text-white/70">
            <Link to="/" className="hover:text-white">Inicio</Link> / {collection ? <Link to="/colecciones" className="hover:text-white">Colecciones</Link> : <Link to="/tienda" className="hover:text-white">Tienda</Link>}
            {category && subcategory && <> / <Link to={`/tienda/${category.slug}`} className="hover:text-white">{category.name}</Link></>} / <span className="text-white">{title}</span>
          </nav>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h1 key={title} className="hero-rise m-0 font-display text-[clamp(52px,7vw,96px)] leading-[0.9] uppercase"><span className="text-chrome">{title}</span></h1>
            <span className="text-[13px] tracking-[0.06em] text-white/75">{filtered.length} productos</span>
          </div>
          {!collection && (
            <nav aria-label="Categorías" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
              <Link to={`/tienda${filtro ? `?filtro=${filtro}` : ''}`} aria-current={!category ? 'page' : undefined} className={pill(!category)}>Todo</Link>
              {categories.map((c) => (
                <Link key={c.id} to={`/tienda/${c.slug}`} aria-current={category?.id === c.id ? 'page' : undefined} className={pill(category?.id === c.id)}>{c.name}</Link>
              ))}
            </nav>
          )}
        </div>
      </ShopHero>

      <div className="mx-auto flex max-w-[1320px] gap-8 px-4 pb-20 pt-8 sm:px-6">
        <aside aria-label="Filtros" className="hidden w-[250px] shrink-0 lg:block">{Filters}</aside>

        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <button onClick={() => setFiltersOpen(true)} className="flex h-11 items-center gap-2 border-2 border-ink px-3.5 text-[13px] font-extrabold lg:hidden">
                <SlidersHorizontal size={16} /> FILTROS
              </button>
              <label className="relative flex min-w-[200px] flex-1 items-center sm:max-w-[320px]">
                <Search size={16} className="absolute left-3 text-muted-dark" aria-hidden />
                <span className="sr-only">Buscar</span>
                <input
                  type="search"
                  placeholder="Buscar en la tienda"
                  defaultValue={q}
                  onKeyDown={(e) => e.key === 'Enter' && setParam('q', (e.target as HTMLInputElement).value)}
                  onBlur={(e) => setParam('q', e.target.value)}
                  className="h-11 w-full border-2 border-ink bg-transparent pl-9 pr-3 text-[14px]"
                />
              </label>
              {chips.map(([k, l, rm]) => (
                <button key={k} onClick={rm} className="flex h-9 items-center gap-1.5 bg-ink px-3 text-[12px] font-bold text-silver">
                  {l} <X size={12} aria-hidden /><span className="sr-only">quitar filtro</span>
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-[13px] font-bold">
              Ordenar
              <select value={orden} onChange={(e) => setParam('orden', e.target.value === 'relevancia' ? '' : e.target.value)} className="h-11 border-2 border-ink bg-transparent px-2.5 text-[14px] font-bold">
                <option value="relevancia">Más vendido</option>
                <option value="nuevo">Lo más nuevo</option>
                <option value="precio-asc">Precio: menor a mayor</option>
                <option value="precio-desc">Precio: mayor a menor</option>
              </select>
            </label>
          </div>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-3 border-2 border-dashed border-[#9a9aa0] p-12 text-center">
              <strong className="font-display text-[28px] font-normal">SIN RESULTADOS</strong>
              <span className="text-muted-dark">Prueba con otra talla, color o subcategoría.</span>
              <button onClick={() => setParams({}, { replace: true })} className="h-11 bg-ink px-5 font-extrabold text-silver">LIMPIAR FILTROS</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-5">
              {filtered.map((p) => <ProductCard key={p.id} product={p} category={categories.find((c) => c.id === p.category_id)} />)}
            </div>
          )}
        </div>
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-[65] lg:hidden" role="dialog" aria-modal="true" aria-label="Filtros">
          <button aria-label="Cerrar filtros" className="absolute inset-0 bg-black/60" onClick={() => setFiltersOpen(false)} />
          <div className="absolute inset-y-0 right-0 w-[86%] max-w-[360px] overflow-y-auto bg-paper p-5 text-ink">
            <div className="mb-5 flex items-center justify-between">
              <strong className="font-display text-[26px] font-normal">FILTROS</strong>
              <button aria-label="Cerrar" className="flex h-11 w-11 items-center justify-center" onClick={() => setFiltersOpen(false)}><X /></button>
            </div>
            {Filters}
            <button onClick={() => setFiltersOpen(false)} className="mt-6 h-12 w-full bg-ink font-extrabold text-silver">VER {filtered.length} PRODUCTOS</button>
          </div>
        </div>
      )}
    </div>
  )
}
