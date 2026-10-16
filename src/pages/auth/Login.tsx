import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth } from '@/store/auth'
import { Field, inputCls } from '@/components/ui'
import { isDemo } from '@/lib/supabase'
import { DEMO_ADMIN } from '@/lib/demoStore'
import { AuthShell, FormError } from './AuthShell'

export default function Login() {
  const { user, isAdmin, signIn } = useAuth()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const next = params.get('next')

  if (user) return <Navigate to={next ?? (isAdmin ? '/admin' : '/cuenta')} replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await signIn(email, password)
      const admin = useAuth.getState().isAdmin
      navigate(next ?? (admin ? '/admin' : '/cuenta'), { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos iniciar sesión')
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Inicia" accent="sesión" subtitle="Entra a tu cuenta Icone.">
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Field label="Correo">
          <input className={inputCls} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </Field>
        <Field label="Contraseña">
          <span className="relative flex">
            <input className={`${inputCls} w-full pr-12`} type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button type="button" aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'} onClick={() => setShow(!show)} className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-muted">
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </span>
        </Field>
        <Link to="/recuperar" className="self-end text-[13px] font-bold text-[#c4c4ca] underline">¿Olvidaste tu contraseña?</Link>
        <FormError>{error}</FormError>
        <button disabled={busy} className="h-[52px] bg-chrome text-[15px] font-extrabold tracking-[0.08em] disabled:opacity-50">{busy ? 'ENTRANDO…' : 'ENTRAR'}</button>
        <p className="m-0 text-center text-[14px] text-[#b9b9c0]">
          ¿No tienes cuenta? <Link to={`/registro${next ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-bold text-silver underline">Regístrate</Link>
        </p>
        {isDemo && (
          <p className="m-0 rounded-lg bg-[#2a2a10] p-3 text-[12px] text-[#e8e2a0]">
            Modo demo · admin: <strong>{DEMO_ADMIN.email}</strong> / <strong>{DEMO_ADMIN.password}</strong>
          </p>
        )}
      </form>
    </AuthShell>
  )
}
