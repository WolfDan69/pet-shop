import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import { CartProvider } from '../features/cart/model/CartProvider'
import { useCart } from '../features/cart/model/context'
import { AsyncState } from '../shared/ui/AsyncState'
import { Header } from './layout/Header'
import './styles.css'

const CatalogPage = lazy(() => import('../pages/CatalogPage'))
const ProductPage = lazy(() => import('../pages/ProductPage'))
const CartPage = lazy(() => import('../pages/CartPage'))
const CheckoutPage = lazy(() => import('../pages/CheckoutPage'))
const CharitiesPage = lazy(() => import('../pages/CharitiesPage'))
const OrderSuccessPage = lazy(() => import('../pages/OrderSuccessPage'))
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'))
const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 60_000, refetchOnWindowFocus: false } } })

function ApplicationRoutes() {
  const cart = useCart()
  return (
    <>
      <a className="skip-link" href="#main-content">К содержимому</a>
      <Header />
      {cart.storageError && <div className="container"><Alert severity="warning">Браузер не разрешает сохранить корзину. Покупки доступны, но после обновления страницы корзина может очиститься.</Alert></div>}
      <Suspense fallback={<div className="container page"><AsyncState loading onRetry={() => {}} /></div>}>
        <Routes>
          <Route path="/" element={<CatalogPage />} />
          <Route path="/products/:id" element={<ProductPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/charities" element={<CharitiesPage />} />
          <Route path="/order-success" element={<OrderSuccessPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <BrowserRouter><ApplicationRoutes /></BrowserRouter>
      </CartProvider>
    </QueryClientProvider>
  )
}
