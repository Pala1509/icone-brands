import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Encabezado de la tienda con fondo en movimiento.
 * - Si la categoría tiene video, lo reproduce en bucle, mudo.
 * - Si no, usa la foto con un zoom lento.
 * - Al cambiar de categoría el fondo nuevo entra con un fundido.
 * - Con "reducir movimiento" o ahorro de datos muestra la foto quieta.
 * - El video se pausa cuando el encabezado sale de la pantalla.
 */
export function ShopHero({ mediaKey, video, image, children }: { mediaKey: string; video?: string | null; image?: string | null; children: ReactNode }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [calm] = useState(() => {
    if (typeof window === 'undefined') return false
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true
    return reduce || saveData
  })
  const playVideo = !!video && !calm

  useEffect(() => {
    const v = ref.current
    if (!v) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) void v.play().catch(() => {}); else v.pause() })
    io.observe(v)
    return () => io.disconnect()
  }, [mediaKey, playVideo])

  return (
    <section className="relative isolate overflow-hidden bg-ink text-[#f4f4f6]">
      <div key={mediaKey} aria-hidden className="shop-media-in absolute inset-0 -z-20">
        {playVideo ? (
          <video
            ref={ref}
            src={video!}
            poster={image ?? undefined}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            className="h-full w-full object-cover"
          />
        ) : image ? (
          <>
            {/* la foto difuminada da el color de fondo; la nítida va a la derecha (en celular ocupa todo) */}
            <img src={image} alt="" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-45 blur-2xl" />
            <div className="absolute inset-y-0 right-0 w-full overflow-hidden lg:w-[46%] lg:[mask-image:linear-gradient(to_right,transparent,black_38%)]">
              <img src={image} alt="" className={`h-full w-full object-cover object-[center_35%] ${calm ? '' : 'hero-drift'}`} />
            </div>
          </>
        ) : (
          <div className="h-full w-full bg-[radial-gradient(ellipse_at_75%_0%,#34343a_0%,#121214_60%)]" />
        )}
      </div>
      {/* oscurece abajo y a la izquierda para leer el título y los botones */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(10,10,11,.95)_0%,rgba(10,10,11,.55)_45%,rgba(10,10,11,.25)_100%),linear-gradient(to_right,rgba(10,10,11,.7)_0%,rgba(10,10,11,0)_65%)]" />
      {children}
    </section>
  )
}
