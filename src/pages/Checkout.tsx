import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CalendarDays, Lock } from 'lucide-react'
import { useCatalog } from '@/store/catalog'
import { useCart } from '@/store/cart'
import { useResolvedCart } from '@/components/CartDrawer'
import { ProductImage } from '@/components/ProductArt'
import { Field, inputCls } from '@/components/ui'
import { createOrder, slotAvailability } from '@/lib/api'
import { dayChip, money, prettyDate, upcomingDates } from '@/lib/format'
import { priceOrder } from '@/lib/pricing'
import { isDemo } from '@/lib/supabase'
import { useAuth } from '@/store/auth'
import type { DeliveryType, PayMode, PaymentMethod } from '@/lib/types'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function Checkout() {
  const { shippingRates = [], deliverySlots = [], settings } = useCatalog()
  const clear = useCart((s) => s.clear)
  const { resolved, groups, comboDiscounts } = useResolvedCart()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [doc, setDoc] = useState('')
  const [type, setType] = useState<DeliveryType>('domicilio')
  const [city, setCity] = useState('Medellín')
  const [address, setAddress] = useState('')
  const dates = useMemo(() => upcomingDates(8), [])
  const [date, setDate] = useState(dates[0])
  const [slotId, setSlotId] = useState('')
  const [avail, setAvail] = useState<Record<string, number> | null>(null)
  const [payMode, setPayMode] = useState<PayMode>('total')
  const [method, setMethod] = useState<PaymentMethod>('wompi')
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  // Con sesión iniciada llenamos los datos guardados del cliente
  const { user, profile } = useAuth()
  useEffect(() => {
    if (!user) return
    setEmail((v) => v || user.email)
    if (!profile) return
    setName((v) => v || profile.full_name)
    setPhone((v) => v || profile.phone)
    setDoc((v) => v || profile.document)
    setAddress((v) => v || profile.address)
    if (profile.city && shippingRates.some((r) => r.city === profile.city)) {
      const r = shippingRates.find((x) => x.city === profile.city)!
      setType((t) => (t === 'domicilio' && !r.allows_home_slot ? 'nacional' : t))
      setCity(profile.city)
    }
  }, [user, profile, shippingRates])

  const homeCities = shippingRates.filter((r) => r.allows_home_slot)
  const cityOptions = type === 'nacional' ? shippingRates.filter((r) => !r.allows_home_slot) : homeCities
  const rate = shippingRates.find((r) => r.city === city)

  // mantener la ciudad coherente con el tipo de entrega
  useEffect(() => {
    if (!cityOptions.some((r) => r.city === city)) setCity(cityOptions[0]?.city ?? '')
    if (type !== 'domicilio' && method === 'contraentrega') setMethod('wompi')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type])

  useEffect(() => {
    if (type === 'nacional') return
    let alive = true
    setAvail(null)
    slotAvailability(date).then((a) => {
      if (!alive) return
      setAvail(a)
      setSlotId((cur) => (cur && (a[cur] ?? 0) > 0 ? cur : deliverySlots.find((s) => (a[s.id] ?? 0) > 0)?.id ?? ''))
    }).catch(() => alive && setAvail({}))
    return () => { alive = false }
  }, [date, type, deliverySlots])

  const price = priceOrder({
    lines: resolved.map((l) => ({ unit_price: l.product.price, qty: l.qty, combo_ref: l.combo_ref })),
    comboDiscounts,
    deliveryType: type,
    shippingRate: rate?.price ?? 0,
    payMode: method === 'contraentrega' ? 'total' : payMode,
    paymentMethod: method,
    depositPct: settings?.deposit_pct ?? 50,
  })
  const slot = deliverySlots.find((s) => s.id === slotId)

  if (resolved.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-5 px-6 py-28 text-center">
        <p className="font-display text-[34px] uppercase">Tu carrito está vacío</p>
        <Link to="/tienda" className="bg-chrome px-7 py-4 font-extrabold tracking-[0.08em]">IR A LA TIENDA</Link>
      </div>
    )
  }

  const validate = () => {
    const e: Record<string, string> = {}
    if (name.trim().length < 3) e.name = 'Escribe tu nombre completo.'
    if (phone.replace(/\D/g, '').length < 10) e.phone = 'Celular de 10 dígitos.'
    if (!EMAIL_RE.test(email.trim())) e.email = 'Correo inválido.'
    if (doc.replace(/\D/g, '').length < 5) e.doc = 'Escribe tu documento.'
    if (!rate) e.city = 'Elige la ciudad.'
    if (type !== 'recogida' && address.trim().length < 6) e.address = 'Escribe la dirección completa.'
    if (type !== 'nacional' && !slotId) e.slot = 'Elige una franja con cupo.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    setServerError('')
    if (!validate()) {
      document.querySelector('[data-invalid="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    setSubmitting(true)
    try {
      const res = await createOrder({
        customer: { name, phone, email, document: doc },
        delivery: { type, city: type === 'recogida' ? homeCities[0]?.city ?? 'Medellín' : city, address, date, slot_id: slotId },
        items: resolved.map((l) => ({ variant_id: l.variant_id, qty: l.qty, combo_ref: l.combo_ref })),
        combos: [...groups.entries()].map(([ref, g]) => ({ ref, combo_slug: g.combo?.slug ?? '' })),
        pay_mode: method === 'contraentrega' ? 'total' : payMode,
        payment_method: method,
        notes,
      })
      clear()
      if (res.checkout_url) window.location.href = res.checkout_url
      else navigate(`/pedido/${res.code}?email=${encodeURIComponent(email.trim().toLowerCase())}&nuevo=1`)
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'No pudimos crear el pedido.')
      setSubmitting(false)
    }
  }

  const opt = (on: boolean) =>
    `flex flex-col items-start gap-1 rounded-xl border p-4 text-left ${on ? 'border-silver bg-[#1a1a1d] shadow-[0_0_20px_rgba(255,255,255,.12)]' : 'border-[#34343a] hover:border-[#6a6a72]'}`
  const err = (k: string) => errors[k] && <span className="text-[12px] font-bold text-[#ff8a8a]">{errors[k]}</span>

  return (
    <form onSubmit={submit} noValidate className="mx-auto flex max-w-[1220px] flex-wrap items-start gap-10 px-4 pb-20 pt-9 sm:px-6">
      <div className="flex min-w-0 flex-[999_1_580px] flex-col gap-9">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h1 className="m-0 font-display text-[44px] uppercase sm:text-[52px]">Finaliza y agenda</h1>
          {!user && (
            <span className="text-[14px] text-[#c4c4ca]">¿Tienes cuenta? <Link to="/ingresar?next=/checkout" className="font-bold text-silver underline">Inicia sesión</Link> y llenamos tus datos.</span>
          )}
        </div>

        <fieldset className="m-0 flex flex-col gap-3.5 border-0 p-0">
          <legend className="mb-3.5 text-[13px] font-extrabold tracking-[0.16em] text-[#b5b5bc]">1 · TUS DATOS</legend>
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div data-invalid={!!errors.name}><Field label="Nombre completo"><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Nombre y apellido" /></Field>{err('name')}</div>
            <div data-invalid={!!errors.phone}><Field label="Celular / WhatsApp"><input className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" inputMode="tel" placeholder="300 000 0000" /></Field>{err('phone')}</div>
            <div data-invalid={!!errors.email}><Field label="Correo"><input className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" type="email" placeholder="tu@correo.com" /></Field>{err('email')}</div>
            <div data-invalid={!!errors.doc}><Field label="Cédula"><input className={inputCls} value={doc} onChange={(e) => setDoc(e.target.value)} inputMode="numeric" placeholder="Para la factura" /></Field>{err('doc')}</div>
          </div>
        </fieldset>

        <fieldset className="m-0 flex flex-col gap-4 border-0 p-0">
          <legend className="mb-3.5 text-[13px] font-extrabold tracking-[0.16em] text-[#b5b5bc]">2 · AGENDA TU ENTREGA</legend>
          <div role="radiogroup" aria-label="Tipo de entrega" className="grid gap-2.5 sm:grid-cols-3">
            {([
              ['domicilio', 'Domicilio', 'Área metropolitana, el día y hora que elijas'],
              ['nacional', 'Envío nacional', 'Despachamos el día que elijas'],
              ['recogida', 'Recoger en punto', 'Sin costo de envío'],
            ] as const).map(([v, l, d]) => (
              <button type="button" role="radio" aria-checked={type === v} key={v} onClick={() => setType(v)} className={opt(type === v)}>
                <strong className="text-[15px]">{l}</strong><span className="text-[12px] text-muted">{d}</span>
              </button>
            ))}
          </div>

          {type !== 'recogida' && (
            <div className="grid gap-3.5 sm:grid-cols-[1fr_2fr]">
              <div data-invalid={!!errors.city}>
                <Field label="Ciudad">
                  <select className={inputCls} value={city} onChange={(e) => setCity(e.target.value)}>
                    {cityOptions.map((r) => <option key={r.id} value={r.city}>{r.city}</option>)}
                  </select>
                </Field>
                {rate && <span className="text-[12px] text-muted">Envío {money(rate.price)} · {rate.eta_label}</span>}
              </div>
              <div data-invalid={!!errors.address}><Field label="Dirección"><input className={inputCls} value={address} onChange={(e) => setAddress(e.target.value)} autoComplete="street-address" placeholder="Calle, número, apto / barrio" /></Field>{err('address')}</div>
            </div>
          )}
          {type === 'recogida' && (
            <div className="rounded-xl border border-[#34343a] px-4 py-3.5 text-[14px] text-[#c4c4ca]">Recoges en: <strong className="text-silver">{settings?.pickup_address}</strong> · {settings?.pickup_hours}</div>
          )}

          <span className="text-[13px] font-bold text-[#c4c4ca]">{type === 'nacional' ? 'Día de despacho' : 'Día de entrega'}</span>
          <div role="radiogroup" aria-label="Día" className="grid grid-cols-4 gap-2 sm:grid-cols-8">
            {dates.map((d) => {
              const c = dayChip(d)
              const on = d === date
              return (
                <button type="button" role="radio" aria-checked={on} aria-label={prettyDate(d)} key={d} onClick={() => setDate(d)}
                  className={`flex flex-col items-center gap-1 rounded-lg border px-1 py-2.5 ${on ? 'border-silver bg-silver text-ink' : 'border-[#34343a] hover:border-[#6a6a72]'}`}>
                  <span className="text-[11px] font-extrabold tracking-[0.06em]">{c.dow}</span>
                  <span className="font-display text-[26px] leading-none">{c.num}</span>
                  <span className="text-[11px]">{c.mon}</span>
                </button>
              )
            })}
          </div>

          {type !== 'nacional' && (
            <div data-invalid={!!errors.slot} className="flex flex-col gap-2">
              <span className="text-[13px] font-bold text-[#c4c4ca]">Franja horaria</span>
              <div role="radiogroup" aria-label="Franja horaria" className="grid gap-2 sm:grid-cols-3">
                {deliverySlots.map((s) => {
                  const left = avail?.[s.id] ?? 0
                  const full = avail !== null && left <= 0
                  const on = s.id === slotId
                  return (
                    <button type="button" role="radio" aria-checked={on} key={s.id} disabled={full || avail === null} onClick={() => setSlotId(s.id)}
                      className={`flex h-[52px] flex-col items-center justify-center rounded-lg border text-[14px] font-extrabold disabled:opacity-40 ${on ? 'border-silver bg-silver text-ink' : 'border-[#34343a] hover:border-[#6a6a72]'}`}>
                      {s.label}
                      <span className="text-[11px] font-semibold opacity-70">{avail === null ? '…' : full ? 'Sin cupo' : left <= 2 ? `Quedan ${left}` : 'Disponible'}</span>
                    </button>
                  )
                })}
              </div>
              {err('slot')}
            </div>
          )}
        </fieldset>

        <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
          <legend className="mb-3.5 text-[13px] font-extrabold tracking-[0.16em] text-[#b5b5bc]">3 · PAGO</legend>
          <div role="radiogroup" aria-label="Medio de pago" className="grid gap-2.5 sm:grid-cols-2">
            <button type="button" role="radio" aria-checked={method === 'wompi'} onClick={() => setMethod('wompi')} className={opt(method === 'wompi')}>
              <strong className="text-[15px]">Pagar en línea</strong><span className="text-[12px] text-muted">Tarjeta, PSE, Nequi o Bancolombia · vía Wompi</span>
            </button>
            <button type="button" role="radio" aria-checked={method === 'contraentrega'} disabled={type !== 'domicilio'} onClick={() => setMethod('contraentrega')} className={`${opt(method === 'contraentrega')} disabled:opacity-40`}>
              <strong className="text-[15px]">Contraentrega</strong><span className="text-[12px] text-muted">Pagas al recibir · solo domicilio área metropolitana</span>
            </button>
          </div>
          {method === 'wompi' && (
            <div role="radiogroup" aria-label="Cuánto pagar hoy" className="grid grid-cols-2 gap-2.5">
              <button type="button" role="radio" aria-checked={payMode === 'total'} onClick={() => setPayMode('total')} className={opt(payMode === 'total')}>
                <strong className="text-[15px]">Pagar todo</strong><span className="text-[12px] text-muted">El pedido queda listo</span>
              </button>
              <button type="button" role="radio" aria-checked={payMode === 'abono'} onClick={() => setPayMode('abono')} className={opt(payMode === 'abono')}>
                <strong className="text-[15px]">Apartar con abono</strong><span className="text-[12px] text-muted">{settings?.deposit_pct ?? 50}% hoy, el resto al recibir</span>
              </button>
            </div>
          )}
          <Field label="Notas para la entrega (opcional)">
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} maxLength={500} className={`${inputCls} h-auto py-3`} placeholder="Ej: dejar en portería, llamar antes" />
          </Field>
        </fieldset>
      </div>

      <aside className="flex min-w-0 flex-[1_1_340px] flex-col gap-4 rounded-[18px] border border-[#2a2a30] bg-[radial-gradient(ellipse_at_50%_0%,#1e1e22_0%,#101012_70%)] p-6 lg:sticky lg:top-4">
        <h2 className="m-0 font-display text-[28px] uppercase">Tu pedido</h2>
        <div className="flex max-h-[300px] flex-col gap-3 overflow-y-auto">
          {resolved.map((l) => (
            <div key={l.key} className="flex items-center gap-3">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line bg-[radial-gradient(circle_at_50%_42%,#34343a_0%,#151517_72%)] text-[#8a8a92]">
                <ProductImage src={l.product.images[0]} kind={l.category?.kind ?? 'tee'} alt="" artClass="w-4/5" />
              </div>
              <div className="flex flex-1 flex-col gap-0.5 text-[13px]">
                <strong className="uppercase leading-tight">{l.product.name}</strong>
                <span className="text-muted">{l.variant.color_name} · {l.variant.size} · x{l.qty}{l.combo_ref ? ' · combo' : ''}</span>
              </div>
              <span className="text-[14px] font-bold">{money(l.product.price * l.qty)}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-[#2a2a30] bg-[#0c0c0e] p-3.5">
          <CalendarDays size={22} aria-hidden />
          <div className="flex flex-col gap-0.5 text-[13px]">
            <span className="font-bold text-[#a3a3aa]">{type === 'domicilio' ? `DOMICILIO · ${city.toUpperCase()}` : type === 'nacional' ? `ENVÍO NACIONAL · ${city.toUpperCase()}` : 'RECOGER EN PUNTO'}</span>
            <strong className="text-[14px]">{prettyDate(date)}{type !== 'nacional' && slot ? ` · ${slot.label}` : ''}</strong>
          </div>
        </div>
        <div className="flex flex-col gap-2.5 border-t border-line pt-4 text-[14px] text-[#c4c4ca]">
          <div className="flex justify-between"><span>Subtotal</span><span>{money(price.subtotal)}</span></div>
          {price.discount > 0 && <div className="flex justify-between"><span>Descuento combos</span><span>-{money(price.discount)}</span></div>}
          <div className="flex justify-between"><span>Envío</span><span>{price.shipping ? money(price.shipping) : 'Gratis'}</span></div>
          <div className="flex justify-between pt-1.5 text-[18px] font-extrabold text-[#f2f2f4]"><span>Total</span><span>{money(price.total)}</span></div>
          <div className="flex justify-between text-[16px] font-extrabold text-silver">
            <span>{method === 'contraentrega' ? 'Pagas al recibir' : payMode === 'abono' ? `Pagas hoy (abono ${settings?.deposit_pct ?? 50}%)` : 'Pagas hoy'}</span>
            <span>{money(method === 'contraentrega' ? price.total : price.dueNow)}</span>
          </div>
        </div>
        {serverError && <p role="alert" className="m-0 rounded-lg bg-[#3a1416] p-3 text-[13px] font-bold text-[#ffb3b3]">{serverError}</p>}
        <button type="submit" disabled={submitting} className="flex h-14 items-center justify-center gap-2.5 bg-chrome text-[15px] font-extrabold tracking-[0.08em] disabled:opacity-50">
          <Lock size={16} aria-hidden />
          {submitting ? 'PROCESANDO…' : method === 'contraentrega' ? 'CONFIRMAR Y AGENDAR' : isDemo ? 'SIMULAR PAGO' : 'IR A PAGAR'}
        </button>
        <span className="text-center text-[12px] text-[#a3a3aa]">Al continuar aceptas los términos y la política de datos.</span>
      </aside>
    </form>
  )
}
