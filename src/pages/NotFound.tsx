import { Btn } from '@/components/ui'

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-5 px-6 py-28 text-center">
      <span className="font-display text-[96px] leading-none text-chrome">404</span>
      <p className="font-display text-[30px] uppercase">Esta página no existe</p>
      <Btn to="/tienda" arrow>Ir a la tienda</Btn>
    </div>
  )
}
