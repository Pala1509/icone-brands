import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { MailCheck } from 'lucide-react'
import { useAuth } from '@/store/auth'
import { Field, inputCls } from '@/components/ui'
import { AuthShell, FormError } from './AuthShell'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function Register() {
  const { user, signUp } = useAuth()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [f, setF] = useState({ full_name: '', email: '', phone: '', password: '', confirm: '', accepts_marketing: true, terms: false })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const next = params.get('next') ?? '/cuenta'

  if (user && !sent) return <Navigate to={next} replace />

  const set = (k: keyof typeof f, v: string | boolean) => setF((p) => ({ ...p, [k]: v }))

  const validate = () => {
    const e: Record<string, string> = {}
    if (f.full_name.trim().length < 3) e.full_name = 'Escribe tu nombre completo.'
    if (!EMAIL_RE.test(f.email.trim())) e.email = 'Correo inválido.'
    if (f.phone.replace(/\D/g, '').length < 10) e.phone = 'Celular de 10 dígitos.'
    if (f.password.length < 8) e.password = 'Mínimo 8 caracteres.'
    else if (!/\d/.test(f.password) || !/[a-zA-Z]/.test(f.password)) e.password = 'Usa letras y números.'
    if (f.confirm !== f.password) e.confirm = 'Las contraseñas no coinciden.'
    if (!f.terms) e.terms = 'Debes aceptar los términos y la política de datos.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!validate()) return
    setBusy(true)
    try {
      const { needsConfirmation } = await signUp({
        email: f.email, password: f.password, full_name: f.full_name.trim(), phone: f.phone.replace(/\D/g, ''), accepts_marketing: f.accepts_marketing,
      })
      if (needsConfirmation) setSent(true)
      else navigate(next, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos crear la cuenta')
    }
    setBusy(false)
  }

  if (sent) {
    return (
      <AuthShell title="Revisa tu" accent="correo">
        <div className="flex flex-col items-start gap-4 text-[15px] text-[#c4c4ca]">
          <MailCheck size={40} aria-hidden />
          <p className="m-0">Te enviamos un enlace a <strong className="text-silver">{f.email}</strong> para confirmar tu cuenta. Ábrelo y listo.</p>
          <Link to="/ingresar" className="font-bold text-silver underline">Ya la confirmé, iniciar sesión</Link>
        </div>
      </AuthShell>
    )
  }

  const err = (k: string) => errors[k] && <span className="text-[12px] font-bold text-[#ff8a8a]">{errors[k]}</span>

  return (
    <AuthShell title="Crea tu" accent="cuenta" subtitle="Toma menos de un minuto.">
      <form onSubmit={submit} className="flex flex-col gap-3.5" noValidate>
        <div><Field label="Nombre completo"><input className={inputCls} autoComplete="name" value={f.full_name} onChange={(e) => set('full_name', e.target.value)} /></Field>{err('full_name')}</div>
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div><Field label="Correo"><input className={inputCls} type="email" autoComplete="email" value={f.email} onChange={(e) => set('email', e.target.value)} /></Field>{err('email')}</div>
          <div><Field label="Celular / WhatsApp"><input className={inputCls} inputMode="tel" autoComplete="tel" value={f.phone} onChange={(e) => set('phone', e.target.value)} placeholder="300 000 0000" /></Field>{err('phone')}</div>
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div><Field label="Contraseña" hint="Mínimo 8, con letras y números"><input className={inputCls} type="password" autoComplete="new-password" value={f.password} onChange={(e) => set('password', e.target.value)} /></Field>{err('password')}</div>
          <div><Field label="Repite la contraseña"><input className={inputCls} type="password" autoComplete="new-password" value={f.confirm} onChange={(e) => set('confirm', e.target.value)} /></Field>{err('confirm')}</div>
        </div>
        <label className="flex items-start gap-3 text-[14px] text-[#c4c4ca]">
          <input type="checkbox" className="mt-0.5 h-5 w-5 accent-[#EDEDF0]" checked={f.accepts_marketing} onChange={(e) => set('accepts_marketing', e.target.checked)} />
          Quiero enterarme de nuevos drops y promociones.
        </label>
        <label className="flex items-start gap-3 text-[14px] text-[#c4c4ca]">
          <input type="checkbox" className="mt-0.5 h-5 w-5 accent-[#EDEDF0]" checked={f.terms} onChange={(e) => set('terms', e.target.checked)} />
          Acepto los términos y la política de tratamiento de datos.
        </label>
        {err('terms')}
        <FormError>{error}</FormError>
        <button disabled={busy} className="mt-1 h-[52px] bg-chrome text-[15px] font-extrabold tracking-[0.08em] disabled:opacity-50">{busy ? 'CREANDO…' : 'CREAR CUENTA'}</button>
        <p className="m-0 text-center text-[14px] text-[#b9b9c0]">
          ¿Ya tienes cuenta? <Link to={`/ingresar${params.get('next') ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-bold text-silver underline">Inicia sesión</Link>
        </p>
      </form>
    </AuthShell>
  )
}
