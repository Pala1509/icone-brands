import { useState, type ReactNode } from 'react'
import { Film, ImagePlus, Search, X } from 'lucide-react'
import { adminUploadImage } from '@/lib/api'

export const aInput =
  'h-11 w-full rounded-lg border border-[#34343a] bg-[#121214] px-3 text-[14px] text-silver placeholder:text-[#8a8a92] focus:border-silver focus:outline-none'

/** Número con puntos de mil: 120000 → "120.000" */
export const thousands = (n: number | null | undefined) => (n ? n.toLocaleString('es-CO', { maximumFractionDigits: 0 }) : '')

/** Campo de plata: se escribe con puntos de mil y guarda el número limpio. */
export function MoneyInput({ value, onChange, className = aInput, placeholder, label }: {
  value: number | null | undefined; onChange: (n: number | null) => void; className?: string; placeholder?: string; label?: string
}) {
  return (
    <span className="relative block">
      <span aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[14px] text-muted">$</span>
      <input
        aria-label={label}
        inputMode="numeric"
        className={`${className} w-full pl-7`}
        placeholder={placeholder}
        value={thousands(value)}
        onChange={(e) => { const d = e.target.value.replace(/\D/g, ''); onChange(d ? Number(d) : null) }}
      />
    </span>
  )
}

export function PageHead({ title, count, children }: { title: string; count?: number | string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="m-0 font-display text-[34px] uppercase sm:text-[38px]">
        {title} {count !== undefined && <span className="font-sans text-[16px] text-muted">{count}</span>}
      </h1>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  )
}

export function PrimaryBtn({ children, onClick, disabled, type = 'button' }: { children: ReactNode; onClick?: () => void; disabled?: boolean; type?: 'button' | 'submit' }) {
  return (
    <button type={type} onClick={onClick} disabled={disabled} className="flex h-11 items-center gap-2 rounded-lg bg-chrome px-4 text-[14px] font-extrabold disabled:opacity-50">
      {children}
    </button>
  )
}

export function GhostBtn({ children, onClick, disabled, danger }: { children: ReactNode; onClick?: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex h-11 items-center gap-2 rounded-lg border px-4 text-[14px] font-bold disabled:opacity-50 ${danger ? 'border-transparent text-[#ff8a8a] hover:bg-[#3a1416]' : 'border-line-2 hover:border-silver'}`}
    >
      {children}
    </button>
  )
}

export function Drawer({ title, onClose, children, footer, wide }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Cerrar" className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className={`absolute inset-y-0 right-0 flex w-full flex-col bg-[#0f0f11] ${wide ? 'max-w-[760px]' : 'max-w-[560px]'}`}>
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="m-0 font-display text-[28px] uppercase">{title}</h2>
          <button aria-label="Cerrar" className="flex h-11 w-11 items-center justify-center" onClick={onClose}><X /></button>
        </div>
        <div className="scroll-thin flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain p-6 [&>*]:shrink-0">{children}</div>
        {footer && <div className="flex gap-2 border-t border-line px-6 py-4">{footer}</div>}
      </div>
    </div>
  )
}

export function Label({ text, children, className = '' }: { text: string; children: ReactNode; className?: string }) {
  return (
    <label className={`flex min-w-0 flex-col gap-1 text-[12px] text-muted ${className}`}>
      {text}
      {children}
    </label>
  )
}

export function ErrorNote({ children }: { children: ReactNode }) {
  if (!children) return null
  return <p role="alert" className="m-0 rounded-lg bg-[#3a1416] p-3 text-[13px] font-bold text-[#ffb3b3]">{children}</p>
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="m-0 rounded-xl border border-dashed border-line-2 p-8 text-center text-[14px] text-muted">{children}</p>
}

export function Table({ head, children, minW = 640 }: { head: ReactNode[]; children: ReactNode; minW?: number }) {
  return (
    <div className="scroll-thin shrink-0 overflow-x-auto rounded-xl border border-line">
      <table className="w-full border-collapse text-[14px]" style={{ minWidth: minW }}>
        <thead className="bg-[#121214] text-left text-[12px] text-muted">
          <tr>{head.map((h, i) => <th key={i} className="p-3 font-bold">{h}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex h-11 items-center gap-2.5 text-[13px] font-bold">
      <span className={`relative h-6 w-11 rounded-full transition ${on ? 'bg-silver' : 'bg-line-2'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-ink transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
      </span>
      {label}
    </button>
  )
}

export const slugify = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

/** Barra de filtros en una sola fila: buscador a la izquierda, filtros y acciones a la derecha. */
export function Toolbar({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">{children}</div>
}

export function SearchInput({ value, onChange, placeholder = 'Buscar', label }: { value: string; onChange: (v: string) => void; placeholder?: string; label?: string }) {
  return (
    <label className="relative flex min-w-[220px] flex-1 items-center">
      <span className="sr-only">{label ?? placeholder}</span>
      <Search size={16} aria-hidden className="pointer-events-none absolute left-3 text-[#8a8a92]" />
      <input type="search" className={`${aInput} pl-9`} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}

export function FilterSelect({ value, onChange, label, children }: { value: string; onChange: (v: string) => void; label: string; children: ReactNode }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={`${aInput} sm:w-[210px] sm:shrink-0`}>
      {children}
    </select>
  )
}

/** Una sola foto con vista previa: subir, cambiar o quitar. */
export function ImageField({ value, onChange, hint, aspect = 'aspect-[16/9]', width = 'max-w-[420px]' }: { value: string | null | undefined; onChange: (url: string | null) => void; hint?: string; aspect?: string; width?: string }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const upload = async (file?: File) => {
    if (!file) return
    setBusy(true)
    setError('')
    try { onChange(await adminUploadImage(file)) } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo subir la foto') }
    setBusy(false)
  }
  return (
    <div className="flex flex-col gap-2">
      <div className={`relative w-full overflow-hidden rounded-lg border border-dashed border-line-2 bg-[#121214] ${width} ${aspect}`}>
        {value ? (
          <>
            <img src={value} alt="" className="h-full w-full object-cover" />
            <button type="button" aria-label="Quitar foto" onClick={() => onChange(null)} className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/75"><X size={14} /></button>
          </>
        ) : (
          <span className="flex h-full flex-col items-center justify-center gap-1 text-[12px] text-muted"><ImagePlus size={22} /> Sin foto</span>
        )}
      </div>
      <label className={`flex h-10 w-fit cursor-pointer items-center gap-2 rounded-lg border border-line-2 px-4 text-[13px] font-bold hover:border-silver ${busy ? 'pointer-events-none opacity-50' : ''}`}>
        <ImagePlus size={16} /> {busy ? 'Subiendo…' : value ? 'Cambiar foto' : 'Subir foto'}
        <input type="file" accept="image/*" className="sr-only" onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = '' }} />
      </label>
      {hint && <span className="text-[12px] text-muted">{hint}</span>}
      {error && <span role="alert" className="text-[12px] text-[#ff8a8a]">{error}</span>}
    </div>
  )
}

const MAX_VIDEO_MB = 25

/** Un video corto con vista previa: subir, cambiar o quitar. */
export function VideoField({ value, onChange, hint }: { value: string | null | undefined; onChange: (url: string | null) => void; hint?: string }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const upload = async (file?: File) => {
    if (!file) return
    setError('')
    if (!file.type.startsWith('video/')) return setError('Ese archivo no es un video.')
    if (file.size > MAX_VIDEO_MB * 1024 * 1024) return setError(`El video pesa ${(file.size / 1048576).toFixed(0)} MB. Máximo ${MAX_VIDEO_MB} MB: acórtalo o comprímelo.`)
    setBusy(true)
    try { onChange(await adminUploadImage(file)) } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo subir el video') }
    setBusy(false)
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="relative aspect-[21/9] w-full max-w-[420px] overflow-hidden rounded-lg border border-dashed border-line-2 bg-[#121214]">
        {value ? (
          <>
            <video src={value} muted loop autoPlay playsInline className="h-full w-full object-cover" />
            <button type="button" aria-label="Quitar video" onClick={() => onChange(null)} className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/75"><X size={14} /></button>
          </>
        ) : (
          <span className="flex h-full flex-col items-center justify-center gap-1 text-[12px] text-muted"><Film size={22} /> Sin video</span>
        )}
      </div>
      <label className={`flex h-10 w-fit cursor-pointer items-center gap-2 rounded-lg border border-line-2 px-4 text-[13px] font-bold hover:border-silver ${busy ? 'pointer-events-none opacity-50' : ''}`}>
        <Film size={16} /> {busy ? 'Subiendo…' : value ? 'Cambiar video' : 'Subir video'}
        <input type="file" accept="video/mp4,video/webm,video/quicktime" className="sr-only" onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = '' }} />
      </label>
      {hint && <span className="text-[12px] text-muted">{hint}</span>}
      {error && <span role="alert" className="text-[12px] text-[#ff8a8a]">{error}</span>}
    </div>
  )
}
