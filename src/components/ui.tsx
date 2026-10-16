import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export function Wordmark({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const big = size === 'lg' ? 'text-[34px]' : size === 'sm' ? 'text-[22px]' : 'text-[28px]'
  return (
    <span className="inline-flex flex-col items-center gap-0.5 leading-none">
      <span className={`font-brand font-bold tracking-[0.06em] text-chrome ${big}`}>ICONE</span>
      <span className="font-brand text-[11px] tracking-[0.42em] text-[#cfcfd4]">BRANDS</span>
    </span>
  )
}

export function TornEdge({ from, to, flip = false }: { from: string; to: string; flip?: boolean }) {
  const d = flip
    ? 'M0 34 L0 20 L44 12 L80 22 L122 8 L160 18 L204 10 L240 24 L284 11 L326 20 L368 6 L410 17 L454 9 L496 23 L538 12 L582 19 L620 7 L664 21 L708 11 L750 18 L794 6 L836 22 L878 13 L920 20 L964 8 L1008 17 L1050 10 L1094 23 L1136 12 L1178 19 L1222 7 L1264 21 L1306 11 L1348 18 L1392 8 L1440 16 L1440 34 Z'
    : 'M0 34 L0 18 L40 10 L72 20 L110 6 L150 16 L196 8 L230 22 L276 9 L318 18 L360 4 L402 15 L446 7 L488 21 L530 10 L574 17 L612 5 L656 19 L700 9 L742 16 L786 4 L828 20 L870 11 L912 18 L956 6 L1000 15 L1042 8 L1086 21 L1128 10 L1170 17 L1214 5 L1256 19 L1298 9 L1340 16 L1384 6 L1440 14 L1440 34 Z'
  return (
    <svg aria-hidden viewBox="0 0 1440 34" preserveAspectRatio="none" className="torn-edge" style={{ background: from }}>
      <path d={d} fill={to} />
    </svg>
  )
}

export function Sticker({ children, tone = 'chrome', rotate = -3, className = '' }: { children: ReactNode; tone?: 'chrome' | 'paper' | 'ink'; rotate?: number; className?: string }) {
  const toneCls =
    tone === 'chrome' ? 'bg-chrome' : tone === 'paper' ? 'bg-paper text-ink' : 'bg-ink text-silver border border-line-2'
  return (
    <span
      className={`inline-block px-3.5 py-2 font-display text-[18px] leading-[1.1] shadow-[0_8px_20px_rgba(0,0,0,.45)] ${toneCls} ${className}`}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      {children}
    </span>
  )
}

type BtnProps = { to?: string; onClick?: () => void; children: ReactNode; variant?: 'chrome' | 'outline' | 'ink' | 'outline-dark'; arrow?: boolean; className?: string; type?: 'button' | 'submit'; disabled?: boolean }

export function Btn({ to, onClick, children, variant = 'chrome', arrow, className = '', type = 'button', disabled }: BtnProps) {
  const v = {
    chrome: 'bg-chrome hover:shadow-[0_0_30px_rgba(255,255,255,.3)]',
    outline: 'border-2 border-silver text-silver hover:bg-silver hover:text-ink',
    ink: 'bg-ink text-silver hover:bg-ink-3',
    'outline-dark': 'border-2 border-ink text-ink hover:bg-ink hover:text-silver',
  }[variant]
  const cls = `inline-flex h-[52px] items-center justify-center gap-3 px-7 text-[14px] font-extrabold tracking-[0.08em] uppercase transition disabled:opacity-40 ${v} ${className}`
  const inner = (
    <>
      {children}
      {arrow && <ArrowRight aria-hidden size={18} strokeWidth={2.4} />}
    </>
  )
  if (to) return <Link to={to} className={cls}>{inner}</Link>
  return <button type={type} onClick={onClick} className={cls} disabled={disabled}>{inner}</button>
}

export function SectionTitle({ children, dark = false, underline = true }: { children: ReactNode; dark?: boolean; underline?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5">
      <h2 className={`m-0 font-display text-[44px] uppercase leading-none sm:text-[58px] ${dark ? 'text-ink' : 'text-silver'}`}>{children}</h2>
      {underline && (
        <svg aria-hidden width="170" height="14" viewBox="0 0 170 14" fill="none">
          <path d="M2 9C46 3 100 2 168 7" stroke="#9A9AA2" strokeWidth="7" strokeLinecap="round" />
        </svg>
      )}
    </div>
  )
}

export function Spinner({ label = 'Cargando…' }: { label?: string }) {
  return (
    <div role="status" className="flex min-h-[40vh] items-center justify-center gap-3 text-muted">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-line-2 border-t-silver" />
      {label}
    </div>
  )
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-[13px] text-[#c4c4ca]">
      {label}
      {children}
      {hint && <span className="text-[12px] text-muted">{hint}</span>}
    </label>
  )
}

export const inputCls =
  'h-[50px] rounded-[10px] border border-[#34343a] bg-[#121214] px-4 text-[15px] text-silver placeholder:text-[#8a8a92] focus:border-silver focus:outline-none'
