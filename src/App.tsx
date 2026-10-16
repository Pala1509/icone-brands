import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Spinner } from './components/ui'
import Home from './pages/Home'
import Shop from './pages/Shop'
import ProductPage from './pages/ProductPage'
import Collections from './pages/Collections'
import Combo from './pages/Combo'
import About from './pages/About'
import Checkout from './pages/Checkout'
import Track from './pages/Track'
import NotFound from './pages/NotFound'

const Admin = lazy(() => import('./admin/Admin'))

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="tienda" element={<Shop />} />
        <Route path="tienda/:categoria" element={<Shop />} />
        <Route path="tienda/:categoria/:sub" element={<Shop />} />
        <Route path="producto/:slug" element={<ProductPage />} />
        <Route path="colecciones" element={<Collections />} />
        <Route path="colecciones/:slug" element={<Shop />} />
        <Route path="combo" element={<Combo />} />
        <Route path="nosotros" element={<About />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="pedido" element={<Track />} />
        <Route path="pedido/:code" element={<Track />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route
        path="admin/*"
        element={
          <Suspense fallback={<Spinner />}>
            <Admin />
          </Suspense>
        }
      />
    </Routes>
  )
}
