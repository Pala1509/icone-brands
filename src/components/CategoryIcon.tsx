import type { ProductKind } from '@/lib/types'

/**
 * Íconos de línea para las categorías (tarjetas del inicio).
 * Mismo lienzo 24×24 y mismo trazo en todos para que se vean como un set.
 */
const PATHS: Record<ProductKind, string[]> = {
  // zapatilla de lado: capellada, cordones, suela gruesa
  shoe: [
    'M2.5 16.2v-2.6c0-.6.4-1 1-1h1.8l3.4-4.1c.3-.4.9-.5 1.3-.2l1.6 1.1 1.5-1.4c.3-.3.8-.3 1.1 0l1.6 1.6c1.1 1.1 2.5 1.7 4 1.9l.6.1c.9.1 1.6.9 1.6 1.8v2.8',
    'M2.5 16.2h19v1.6c0 .7-.6 1.2-1.2 1.2H3.7c-.7 0-1.2-.5-1.2-1.2z',
    'M9.6 10.6l1.1 1.1M11.6 9.8l1.1 1.1M13.6 9.2l1 1',
    'M7 16.2c1.2-1.3 2.6-2 4.4-2',
  ],
  // conjunto: chaqueta de sudadera con cremallera y franjas en las mangas
  set: [
    'M8.2 3 4 5.2 2.4 13.6l2.7.6 1.7-5V21h10.4V9.2l1.7 5 2.7-.6L20 5.2 15.8 3',
    'M8.2 3 9.8 5.4h4.4L15.8 3',
    'M12 5.4V21',
    'M4.6 6.4 3.2 13.3M5.8 6 4.4 13.5',
    'M7.6 15.6h2.6M13.8 15.6h2.6',
  ],
  // buzo con capucha, cordones y bolsillo canguro
  hoodie: [
    'M8.4 6.4C7.4 4.4 8.9 2.8 12 2.8s4.6 1.6 3.6 3.6',
    'M8.4 4.8 4 7.2 2.6 14.2l2.7.6 1.3-3.8v10.5h10.8V11l1.3 3.8 2.7-.6L20 7.2l-4.4-2.4',
    'M8.6 6.4c.9 1.2 2 1.8 3.4 1.8s2.5-.6 3.4-1.8',
    'M11 8.2v2.6M13 8.2v2.6',
    'M8.6 15.6h6.8l-.9 3H9.5z',
  ],
  // camiseta
  tee: [
    'M8.4 3.2 3 5.8l1.9 4.3 2.3-1V20.8h9.6V9.1l2.3 1L21 5.8l-5.4-2.6c-.5 1.6-1.9 2.6-3.6 2.6s-3.1-1-3.6-2.6z',
  ],
  // pantalón cargo
  pants: [
    'M6 2.8h12l1.3 18.4h-5.1L12 10.4l-2.2 10.8H4.7z',
    'M6.2 5.4h11.6',
    'M12 5.4v3',
    'M5.6 12.6h3l-.3 3.4H5.4zM15.4 12.6h3l.2 3.4h-3z',
  ],
  // gorra de lado
  acc: [
    'M3.6 15.4C3.6 9.9 7.2 6 12 6s8.4 3.9 8.4 9.4',
    'M2.6 15.4h18.6c.7 0 .9.9.3 1.2-2.2 1.1-5.1 1.6-7.9 1.6H3.6c-.6 0-1-.4-1-1z',
    'M12 6V4.8',
    'M12 6c-1.6 2.4-2.3 5.6-2.3 9.4',
  ],
}

export function CategoryIcon({ kind, className = '', strokeWidth = 1.4 }: { kind: ProductKind; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      {PATHS[kind].map((d) => <path key={d} d={d} />)}
    </svg>
  )
}
