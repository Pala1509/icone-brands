import { CalendarDays, Layers, Sparkles } from 'lucide-react'
import { Btn, TornEdge } from '@/components/ui'
import { useCatalog } from '@/store/catalog'
import { waLink } from '@/lib/format'

export default function About() {
  const { settings } = useCatalog()
  const faq: [string, string][] = [
    ['¿Cómo funciona agendar un pedido?', 'Al pagar eliges el tipo de entrega, el día y la franja horaria. Te confirmamos por correo y puedes seguir tu pedido en línea.'],
    ['¿Puedo apartar una prenda?', `Sí, con un abono del ${settings?.deposit_pct ?? 50}%. Pagas el resto al recibir.`],
    ['¿Cuánto tarda el envío nacional?', 'Depende de la ciudad: lo ves al elegirla en el pago. Despachamos el día que agendes.'],
    ['¿Hacen cambios de talla?', settings?.returns_policy ?? ''],
  ]
  return (
    <>
      <section className="overflow-hidden bg-[radial-gradient(ellipse_at_30%_40%,#34343a_0%,#121214_50%,#0a0a0b_80%)]">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center gap-12 px-4 pb-24 pt-14 sm:px-6">
          <div className="relative flex flex-[1_1_380px] justify-center">
            <img src="/logo-icone.jpg" alt="Logo de Icone Brands" className="aspect-square w-full max-w-[440px] -rotate-3 border-[10px] border-[#f4f4f2] object-cover shadow-[0_30px_70px_rgba(0,0,0,.6)]" />
            <span aria-hidden className="bg-chrome absolute -top-2.5 left-[12%] h-8 w-[130px] -rotate-[18deg] opacity-90" />
          </div>
          <div className="flex flex-[1_1_460px] flex-col gap-5">
            <span className="text-[12px] font-extrabold tracking-[0.2em] text-[#a3a3aa]">SOBRE NOSOTROS</span>
            <h1 className="m-0 font-display text-[clamp(64px,8vw,120px)] leading-[0.88] uppercase">Somos<br /><span className="skew-accent text-chrome">Icone.</span></h1>
            <p className="m-0 max-w-[520px] text-[18px] leading-relaxed text-[#d4d4d9]">
              Nacimos en Medellín con una idea simple: que vestir bien no dependa de pagar de más. Traemos prendas en textil turco y peruano, elegidas pieza por pieza por su material y sus acabados.
            </p>
          </div>
        </div>
      </section>

      <div className="relative z-[2] -mt-[33px]"><TornEdge from="transparent" to="#EDEDEA" /></div>

      <section className="bg-paper text-ink">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-10 px-4 pb-20 pt-12 sm:px-6">
          <h2 className="m-0 font-display text-[48px] leading-none uppercase sm:text-[56px]">Lo que nos mueve</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {[
              [Layers, 'El material primero', 'Algodón pima peruano y tejidos turcos de alto gramaje. Si no se siente bien en la mano, no entra a la tienda.', true],
              [Sparkles, 'Acabados que duran', 'Costuras reforzadas, cuellos que no se deforman y colores que aguantan el lavado.', false],
              [CalendarDays, 'A tu ritmo', 'Agenda el día y la hora de entrega, aparta con abono o recoge en nuestro punto.', false],
            ].map(([Icon, t, d, dark]) => {
              const I = Icon as typeof Layers
              return (
                <div key={t as string} className={`flex min-h-[240px] flex-col gap-3.5 p-7 ${dark ? 'bg-ink text-[#f4f4f6]' : 'border-2 border-ink'}`}>
                  <I size={34} strokeWidth={1.5} aria-hidden />
                  <span className="font-display text-[30px] leading-none uppercase">{t as string}</span>
                  <span className={`text-[15px] leading-relaxed ${dark ? 'text-[#c4c4ca]' : 'text-[#3a3a40]'}`}>{d as string}</span>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section id="faq" className="mx-auto flex max-w-[1320px] flex-wrap gap-10 px-4 py-20 sm:px-6">
        <div className="flex flex-[1_1_360px] flex-col gap-4">
          <h2 className="m-0 font-display text-[48px] leading-[0.95] uppercase sm:text-[52px]">Visítanos o<br /><span className="text-chrome">escríbenos</span></h2>
          <div className="flex flex-col gap-3 text-[15px] text-[#c4c4ca]">
            <span><strong className="text-[#f4f4f6]">Punto de recogida:</strong> {settings?.pickup_address}</span>
            <span><strong className="text-[#f4f4f6]">Horario:</strong> {settings?.pickup_hours}</span>
            <span><strong className="text-[#f4f4f6]">Instagram:</strong> @{settings?.instagram}</span>
          </div>
          <div className="mt-1.5 flex flex-wrap gap-3">
            {settings && (
              <a href={waLink(settings.whatsapp, 'Hola Icone Brands 👋')} target="_blank" rel="noreferrer" className="inline-flex h-[52px] items-center bg-chrome px-6 text-[14px] font-extrabold tracking-[0.08em]">ESCRIBIR POR WHATSAPP</a>
            )}
            <Btn to="/pedido" variant="outline">Seguir mi pedido</Btn>
          </div>
        </div>
        <div className="flex flex-[1_1_460px] flex-col">
          <h3 className="mb-3 text-[14px] font-extrabold tracking-[0.14em] text-[#a3a3aa]">PREGUNTAS FRECUENTES</h3>
          {faq.map(([q, a], i) => (
            <details key={q} className={`border-t border-[#2a2a30] py-4 ${i === faq.length - 1 ? 'border-b' : ''}`}>
              <summary className="cursor-pointer text-[16px] font-bold">{q}</summary>
              <p className="mb-0 mt-2.5 leading-relaxed text-[#b9b9c0]">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  )
}
