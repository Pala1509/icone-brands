import { useEffect, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { adminGrantAdmin, adminListAdmins, adminRevokeAdmin, adminSaveSettings } from '@/lib/api'
import { Spinner } from '@/components/ui'
import type { StoreSettings } from '@/lib/types'
import { useAdminCatalog } from './adminStore'
import { ErrorNote, GhostBtn, ImageField, Label, PageHead, PrimaryBtn, VideoField, aInput } from './ui'

export default function SettingsPage() {
  const { data: cat, load } = useAdminCatalog()
  const [s, setS] = useState<StoreSettings | null>(null)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const [admins, setAdmins] = useState<{ user_id: string; email: string }[]>([])
  const [newAdmin, setNewAdmin] = useState('')
  const [adminErr, setAdminErr] = useState('')

  useEffect(() => { if (!cat) void load(); else setS({ ...cat.settings }) }, [cat, load])
  const loadAdmins = () => adminListAdmins().then(setAdmins).catch(() => setAdmins([]))
  useEffect(() => { void loadAdmins() }, [])

  if (!s) return <Spinner />
  const set = <K extends keyof StoreSettings>(k: K, v: StoreSettings[K]) => setS({ ...s, [k]: v })

  const save = async () => {
    setError('')
    setMsg('')
    if (s.deposit_pct < 10 || s.deposit_pct > 100) return setError('El abono debe estar entre 10% y 100%.')
    try { await adminSaveSettings({ ...s, whatsapp: s.whatsapp.replace(/\D/g, '') }); await load(); setMsg('Ajustes guardados.') } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo guardar') }
  }

  const grant = async () => {
    setAdminErr('')
    try { await adminGrantAdmin(newAdmin); setNewAdmin(''); await loadAdmins() } catch (e) { setAdminErr(e instanceof Error ? e.message : 'No se pudo') }
  }
  const revoke = async (id: string, email: string) => {
    if (!window.confirm(`¿Quitar el acceso de admin a ${email}?`)) return
    setAdminErr('')
    try { await adminRevokeAdmin(id); await loadAdmins() } catch (e) { setAdminErr(e instanceof Error ? e.message : 'No se pudo') }
  }

  return (
    <div className="flex max-w-[860px] flex-col gap-8">
      <PageHead title="Ajustes"><PrimaryBtn onClick={save}>Guardar</PrimaryBtn></PageHead>
      <ErrorNote>{error}</ErrorNote>
      {msg && <p role="status" className="m-0 text-[14px] text-[#9fe0b8]">{msg}</p>}

      <section className="grid gap-3 sm:grid-cols-2">
        <h2 className="m-0 text-[16px] font-extrabold uppercase sm:col-span-2">Datos de la tienda</h2>
        <Label text="WhatsApp del negocio (con 57)"><input className={aInput} value={s.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} placeholder="573001234567" /></Label>
        <Label text="Instagram (sin @)"><input className={aInput} value={s.instagram} onChange={(e) => set('instagram', e.target.value)} /></Label>
        <Label text="Dirección del punto de recogida"><input className={aInput} value={s.pickup_address} onChange={(e) => set('pickup_address', e.target.value)} /></Label>
        <Label text="Horario del punto"><input className={aInput} value={s.pickup_hours} onChange={(e) => set('pickup_hours', e.target.value)} placeholder="Lunes a sábado 10 am – 7 pm" /></Label>
        <Label text="Abono para apartar (%)"><input className={aInput} inputMode="numeric" value={s.deposit_pct} onChange={(e) => set('deposit_pct', Number(e.target.value.replace(/\D/g, '')) || 0)} /></Label>
        <Label text="Política de cambios (sale en el pie de página)" className="sm:col-span-2"><textarea rows={3} className={`${aInput} h-auto py-2`} value={s.returns_policy} onChange={(e) => set('returns_policy', e.target.value)} /></Label>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <h2 className="m-0 text-[16px] font-extrabold uppercase sm:col-span-2">Portada del inicio</h2>
        <div className="sm:col-span-2">
          <ImageField value={s.hero_image} onChange={(url) => set('hero_image', url)} hint="Foto horizontal grande (mínimo 1800 px de ancho). Deja el lado izquierdo despejado: ahí va el texto. Sin foto se ve el fondo oscuro con el producto del drop." />
        </div>
        <Label text="Texto pequeño de arriba"><input className={aInput} value={s.hero_kicker} onChange={(e) => set('hero_kicker', e.target.value)} placeholder="Nueva colección" /></Label>
        <Label text="Título (separa las 2 líneas con |, la segunda sale cromada)"><input className={aInput} value={s.hero_title} onChange={(e) => set('hero_title', e.target.value)} placeholder="Hecho diferente.|Hecho para brillar." /></Label>
        <Label text="Texto debajo del título" className="sm:col-span-2"><textarea rows={2} className={`${aInput} h-auto py-2`} value={s.hero_subtitle} onChange={(e) => set('hero_subtitle', e.target.value)} /></Label>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="m-0 text-[16px] font-extrabold uppercase">Video de la tienda («Todo»)</h2>
        <p className="m-0 text-[13px] text-muted">Sale en /tienda cuando no hay categoría elegida. El video de cada categoría se sube en <strong className="text-silver">Categorías</strong>.</p>
        <VideoField value={s.shop_video} onChange={(url) => set('shop_video', url)} hint="Video horizontal de 6 a 15 segundos, sin audio, MP4, máximo 25 MB. Se repite en bucle detrás del título. Sin video se muestra la foto de la portada." />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="m-0 text-[16px] font-extrabold uppercase">Administradores</h2>
        <p className="m-0 text-[13px] text-muted">La persona primero se registra en la tienda con su correo; luego la agregas aquí.</p>
        {admins.map((a) => (
          <div key={a.user_id} className="flex items-center justify-between rounded-lg border border-line px-4 py-2.5 text-[14px]">
            {a.email}
            <button aria-label={`Quitar a ${a.email}`} className="flex h-9 w-9 items-center justify-center text-[#ff8a8a]" onClick={() => void revoke(a.user_id, a.email)}><Trash2 size={16} /></button>
          </div>
        ))}
        <div className="flex gap-2">
          <input className={aInput} type="email" placeholder="correo@ejemplo.com" value={newAdmin} onChange={(e) => setNewAdmin(e.target.value)} />
          <GhostBtn onClick={grant}>Dar acceso</GhostBtn>
        </div>
        <ErrorNote>{adminErr}</ErrorNote>
      </section>
    </div>
  )
}
