import { useEffect, useRef } from 'react'

/**
 * Polvo plateado flotando sobre la portada.
 * - Sube despacio con un vaivén suave y titila.
 * - Unas pocas partículas toman el verde de la foto para amarrar los colores.
 * - Se pausa cuando la portada no se ve o la pestaña está oculta.
 * - Si la persona pidió menos movimiento en su sistema, no se anima.
 */
const LIME_RATIO = 0.1

interface P { x: number; y: number; r: number; vy: number; sway: number; phase: number; tw: number; lime: boolean; glow: boolean }

export function HeroParticles({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let w = 0
    let h = 0
    let parts: P[] = []
    let raf = 0
    let visible = true
    let last = performance.now()

    const spawn = (anywhere: boolean): P => {
      const big = Math.random() < 0.12
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : h + 10,
        r: big ? 1.6 + Math.random() * 1.4 : 0.5 + Math.random() * 1.1,
        vy: 6 + Math.random() * 16, // px por segundo
        sway: 6 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        tw: 0.6 + Math.random() * 1.6,
        lime: Math.random() < LIME_RATIO,
        glow: big,
      }
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const target = Math.round(Math.min(110, Math.max(35, (w * h) / 14000)))
      parts = Array.from({ length: target }, () => spawn(true))
    }

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const t = now / 1000
      ctx.clearRect(0, 0, w, h)
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i]
        p.y -= p.vy * dt
        if (p.y < -10) { parts[i] = spawn(false); continue }
        const x = p.x + Math.sin(t * 0.5 + p.phase) * p.sway
        // titileo suave + se desvanecen al acercarse arriba
        const fade = Math.min(1, p.y / (h * 0.35))
        const a = (0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * p.tw + p.phase))) * fade
        const color = p.lime ? `rgba(212,255,58,${a * 0.85})` : `rgba(236,236,242,${a})`
        if (p.glow) {
          const g = ctx.createRadialGradient(x, p.y, 0, x, p.y, p.r * 5)
          g.addColorStop(0, p.lime ? `rgba(212,255,58,${a * 0.35})` : `rgba(255,255,255,${a * 0.35})`)
          g.addColorStop(1, 'rgba(255,255,255,0)')
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(x, p.y, p.r * 5, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
      raf = requestAnimationFrame(frame)
    }

    const start = () => { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame) } }
    const stop = () => { cancelAnimationFrame(raf); raf = 0 }

    resize()
    start()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop() })
    io.observe(canvas)
    const onVis = () => (document.hidden ? stop() : start())
    document.addEventListener('visibilitychange', onVis)

    return () => { stop(); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', onVis) }
  }, [])

  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />
}
