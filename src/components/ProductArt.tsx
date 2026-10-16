import type { ProductKind } from '@/lib/types'

/** Silueta de respaldo mientras el producto no tenga foto. */
export function ProductArt({ kind, className = '', strokeWidth }: { kind: ProductKind; className?: string; strokeWidth?: number }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const, 'aria-hidden': true, className }
  switch (kind) {
    case 'shoe':
      return (
        <svg viewBox="0 0 64 40" strokeWidth={strokeWidth ?? 1} {...common}>
          <path d="M4 30c0-8 6-10 12-12l10-8c2-2 5-1 6 1l4 7c8 1 18 3 22 7 3 2 3 6 0 7H6c-1.5 0-2-1-2-2z" />
          <path d="M4 29h56" />
          <path d="M22 14l3 3M26 12l3 3M30 13l3 3" />
        </svg>
      )
    case 'set':
      return (
        <svg viewBox="0 0 48 30" strokeWidth={strokeWidth ?? 0.7} {...common}>
          <path d="M8 3c0 2 1.3 3 3 3s3-1 3-3l5 3 1 5-3 1v12H5V12l-3-1 1-5 5-3z" />
          <path d="M11 6v18" />
          <path d="M28 3h12l1 24h-5l-2-15-2 15h-5z" />
        </svg>
      )
    case 'hoodie':
      return (
        <svg viewBox="0 0 24 24" strokeWidth={strokeWidth ?? 0.55} {...common}>
          <path d="M9 3c0 2 1.3 3 3 3s3-1 3-3l5 3 1 5-3 1v9H6v-9l-3-1 1-5 5-3z" />
          <path d="M8.5 15h7v3h-7z" />
        </svg>
      )
    case 'tee':
      return (
        <svg viewBox="0 0 24 24" strokeWidth={strokeWidth ?? 0.55} {...common}>
          <path d="M8 3l-5 3 2 4 2-1v12h10V9l2 1 2-4-5-3c-.5 1.5-2 2.5-4 2.5S8.5 4.5 8 3z" />
        </svg>
      )
    case 'pants':
      return (
        <svg viewBox="0 0 20 24" strokeWidth={strokeWidth ?? 0.55} {...common}>
          <path d="M4 2h12l1 20h-5l-2-12-2 12H3z" />
          <path d="M4 5h12" />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 28 20" strokeWidth={strokeWidth ?? 0.6} {...common}>
          <path d="M4 14c0-6 4-10 10-10s10 4 10 10z" />
          <path d="M4 14h22c1 0 1.5 1 0 1.5L4 16z" />
        </svg>
      )
  }
}

/** Foto del producto, o la silueta si no tiene. */
export function ProductImage({ src, kind, alt, artClass = 'w-1/2' }: { src?: string; kind: ProductKind; alt: string; artClass?: string }) {
  if (src) return <img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover" />
  return <ProductArt kind={kind} className={artClass} />
}
