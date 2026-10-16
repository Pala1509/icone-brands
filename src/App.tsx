import { lazy, Suspense, useEffect } from 'react'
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
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import { ForgotPassword, ResetPassword } from './pages/auth/Recover'
import Account from './pages/Account'
import { useAuth } from './store/auth'

const Admin = lazy(() => import('./admin/Admin'))

export default function App() {
  const init = useAuth((st) => st.init)
  useEffect(() => init(), [init])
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
        <Route path="ingresar" element={<Login />} />
        <Route path="registro" element={<Register />} />
        <Route path="recuperar" element={<ForgotPassword />} />
        <Route path="restablecer" element={<ResetPassword />} />
        <Route path="cuenta" element={<Account />} />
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
