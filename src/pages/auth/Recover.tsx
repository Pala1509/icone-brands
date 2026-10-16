import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/store/auth'
import { Field, inputCls } from '@/components/ui'
import { isDemo } from '@/lib/supabase'
import { AuthShell, FormError } from './AuthShell'

/** /recuperar: pide el correo y manda el enlace */
export function ForgotPassword() {
  const sendReset = useAuth((s) => s.sendReset)
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await sendReset(email)
      setSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos enviar el correo')
    }
    setBusy(false)
  }

  return (
    <AuthShell title="Recupera tu" accent="contraseña" subtitle="Te mandamos un enlace para crear una nueva.">
      {sent ? (
        <div className="flex flex-col gap-4 text-[15px] text-[#c4c4ca]">
          <p className="m-0">Si existe una cuenta con <strong className="text-silver">{email}</strong>, te llegará un correo en unos minutos. Revisa también la carpeta de spam.</p>
          {isDemo && <p className="m-0 text-[13px] text-[#e8e2a0]">En modo demo no se envían correos.</p>}
          <Link to="/ingresar" className="font-bold text-silver underline">Volver a iniciar sesión</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-4">
          <Field label="Correo de tu cuenta"><input className={inputCls} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
          <FormError>{error}</FormError>
          <button disabled={busy} className="h-[52px] bg-chrome text-[15px] font-extrabold tracking-[0.08em] disabled:opacity-50">{busy ? 'ENVIANDO…' : 'ENVIAR ENLACE'}</button>
          <Link to="/ingresar" className="text-center text-[14px] font-bold text-[#c4c4ca] underline">Volver</Link>
        </form>
      )}
    </AuthShell>
  )
}

/** /restablecer: el usuario llega desde el correo y pone la nueva contraseña */
export function ResetPassword() {
  const { user, setNewPassword } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (password.length < 8) return setError('Mínimo 8 caracteres.')
    if (password !== confirm) return setError('Las contraseñas no coinciden.')
    setBusy(true)
    try {
      await setNewPassword(password)
      navigate('/cuenta', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos cambiar la contraseña')
      setBusy(false)
    }
  }

  if (!user) {
    return (
      <AuthShell title="Enlace" accent="vencido">
        <p className="m-0 text-[15px] text-[#c4c4ca]">Abre el enlace desde el correo más reciente o pide uno nuevo.</p>
        <Link to="/recuperar" className="font-bold text-silver underline">Pedir otro enlace</Link>
      </AuthShell>
    )
  }

  return (
    <AuthShell title="Nueva" accent="contraseña">
      <form onSubmit={submit} className="flex flex-col gap-4">
        <Field label="Nueva contraseña"><input className={inputCls} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
        <Field label="Repítela"><input className={inputCls} type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></Field>
        <FormError>{error}</FormError>
        <button disabled={busy} className="h-[52px] bg-chrome text-[15px] font-extrabold tracking-[0.08em] disabled:opacity-50">GUARDAR CONTRASEÑA</button>
      </form>
    </AuthShell>
  )
}
