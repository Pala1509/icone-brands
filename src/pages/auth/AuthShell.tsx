import type { ReactNode } from 'react'
import { Sticker } from '@/components/ui'

/** Marco común de las pantallas de cuenta: arte de marca a la izquierda, formulario a la derecha. */
export function AuthShell({ title, accent, subtitle, children }: { title: string; accent: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-[1180px] flex-wrap items-stretch gap-0 px-4 py-10 sm:px-6 sm:py-14">
      <div className="relative hidden min-h-[560px] flex-[1_1_420px] flex-col justify-end overflow-hidden rounded-l-[18px] border border-r-0 border-line bg-[radial-gradient(ellipse_at_40%_30%,#3a3a40_0%,#151517_55%,#0a0a0b_90%)] p-10 md:flex">
        <img src="/logo-icone.jpg" alt="" className="absolute right-[-40px] top-[-30px] w-[340px] rotate-6 border-8 border-[#f4f4f2] opacity-90 shadow-[0_30px_60px_rgba(0,0,0,.6)]" />
        <Sticker rotate={-4} className="mb-5 self-start">MIEMBROS ICONE</Sticker>
        <ul className="m-0 flex list-none flex-col gap-3 p-0 text-[15px] text-[#d4d4d9]">
          <li>· Sigue tus pedidos y entregas agendadas</li>
          <li>· Compra más rápido con tus datos guardados</li>
          <li>· Entérate primero de cada drop</li>
        </ul>
      </div>
      <div className="flex flex-[1_1_420px] flex-col justify-center gap-6 rounded-[18px] border border-line bg-[#0f0f11] p-7 sm:p-10 md:rounded-l-none">
        <div className="flex flex-col gap-2">
          <h1 className="m-0 font-display text-[44px] leading-[0.95] uppercase sm:text-[52px]">
            {title} <span className="skew-accent text-chrome">{accent}</span>
          </h1>
          {subtitle && <p className="m-0 text-[15px] text-[#b9b9c0]">{subtitle}</p>}
        </div>
        {children}
      </div>
    </div>
  )
}

export function FormError({ children }: { children: ReactNode }) {
  if (!children) return null
  return <p role="alert" className="m-0 rounded-lg bg-[#3a1416] p-3 text-[13px] font-bold text-[#ffb3b3]">{children}</p>
}
