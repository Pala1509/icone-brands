import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import { getProfile } from '@/lib/api'
import { demoDB, demoSessionUser, saveDemo } from '@/lib/demoStore'
import type { Profile } from '@/lib/types'

export interface AuthUser {
  id: string
  email: string
}

interface AuthState {
  status: 'loading' | 'ready'
  user: AuthUser | null
  profile: Profile | null
  isAdmin: boolean
  /** true cuando el usuario llegó desde el correo de recuperar contraseña */
  recovering: boolean
  init: () => void
  refresh: () => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signUp: (d: { email: string; password: string; full_name: string; phone: string; accepts_marketing: boolean }) => Promise<{ needsConfirmation: boolean }>
  signOut: () => Promise<void>
  sendReset: (email: string) => Promise<void>
  setNewPassword: (password: string) => Promise<void>
}

const translate = (msg: string) => {
  if (/invalid login credentials/i.test(msg)) return 'Correo o contraseña incorrectos.'
  if (/email not confirmed/i.test(msg)) return 'Confirma tu correo: te enviamos un enlace al registrarte.'
  if (/already registered|already exists/i.test(msg)) return 'Ya existe una cuenta con ese correo. Inicia sesión.'
  if (/password should be at least/i.test(msg)) return 'La contraseña debe tener al menos 8 caracteres.'
  if (/rate limit/i.test(msg)) return 'Demasiados intentos. Espera un momento e intenta de nuevo.'
  return msg
}

let started = false

export const useAuth = create<AuthState>((set, get) => ({
  status: 'loading',
  user: null,
  profile: null,
  isAdmin: false,
  recovering: false,

  init: () => {
    if (started) return
    started = true
    if (!supabase) {
      void get().refresh()
      return
    }
    supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') set({ recovering: true })
      // diferido para no bloquear el callback de supabase-js
      setTimeout(() => void get().refresh(), 0)
    })
    void get().refresh()
  },

  refresh: async () => {
    if (!supabase) {
      const u = demoSessionUser()
      set({ status: 'ready', user: u ? { id: u.id, email: u.email } : null, profile: u?.profile ?? null, isAdmin: !!u?.is_admin })
      return
    }
    const { data } = await supabase.auth.getSession()
    const su = data.session?.user
    if (!su) {
      set({ status: 'ready', user: null, profile: null, isAdmin: false })
      return
    }
    const [profile, admin] = await Promise.all([getProfile(su.id), supabase.rpc('is_admin')])
    set({ status: 'ready', user: { id: su.id, email: su.email ?? '' }, profile, isAdmin: !!admin.data })
  },

  signIn: async (email, password) => {
    const mail = email.trim().toLowerCase()
    if (!supabase) {
      const u = demoDB().users.find((x) => x.email === mail && x.password === password)
      if (!u) throw new Error('Correo o contraseña incorrectos.')
      saveDemo((db) => { db.sessionUserId = u.id })
      await get().refresh()
      return
    }
    const { error } = await supabase.auth.signInWithPassword({ email: mail, password })
    if (error) throw new Error(translate(error.message))
    await get().refresh()
  },

  signUp: async ({ email, password, full_name, phone, accepts_marketing }) => {
    const mail = email.trim().toLowerCase()
    if (!supabase) {
      if (demoDB().users.some((x) => x.email === mail)) throw new Error('Ya existe una cuenta con ese correo. Inicia sesión.')
      const id = crypto.randomUUID()
      saveDemo((db) => {
        db.users.push({
          id, email: mail, password, is_admin: false, created_at: new Date().toISOString(),
          profile: { id, full_name, phone, document: '', city: '', address: '', accepts_marketing },
        })
        db.sessionUserId = id
      })
      await get().refresh()
      return { needsConfirmation: false }
    }
    const { data, error } = await supabase.auth.signUp({
      email: mail,
      password,
      options: { data: { full_name, phone, accepts_marketing }, emailRedirectTo: `${window.location.origin}/cuenta` },
    })
    if (error) throw new Error(translate(error.message))
    // Supabase no devuelve error si el correo ya existe: la identidad viene vacía
    if (data.user && data.user.identities?.length === 0) throw new Error('Ya existe una cuenta con ese correo. Inicia sesión.')
    await get().refresh()
    return { needsConfirmation: !data.session }
  },

  signOut: async () => {
    if (!supabase) saveDemo((db) => { db.sessionUserId = null })
    else await supabase.auth.signOut()
    set({ user: null, profile: null, isAdmin: false })
  },

  sendReset: async (email) => {
    if (!supabase) return
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: `${window.location.origin}/restablecer` })
    if (error) throw new Error(translate(error.message))
  },

  setNewPassword: async (password) => {
    if (!supabase) return
    const { error } = await supabase.auth.updateUser({ password })
    if (error) throw new Error(translate(error.message))
    set({ recovering: false })
  },
}))
