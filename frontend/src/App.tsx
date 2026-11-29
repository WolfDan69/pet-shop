import { useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import Header from './components/Header'
import CatalogPage from './pages/CatalogPage'
import ProductPage from './pages/ProductPage'
import CartPage from './pages/CartPage'
import CharitiesPage from './pages/CharitiesPage'
import NotFoundPage from './pages/NotFoundPage'
import type { Product } from './types/product'
import type { CartItem } from './types/cart'
import { loadCart, saveCart } from './utils/cartStorage'
import CheckoutPage from './pages/CheckoutPage'
import './App.css'

function App() {
const [cart, setCart] = useState<CartItem[]>(loadCart)

useEffect(() => {
  saveCart(cart)
}, [cart])

  function addToCart(product: Product) {
    setCart((currentCart) => {
      const exists = currentCart.some(
        (item) => item.product.id === product.id,
      )

      if (exists) {
        return currentCart.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        )
      }

      return [...currentCart, { product, quantity: 1 }]
    })
  }

  function changeQuantity(productId: number, amount: number) {
    setCart((currentCart) =>
      currentCart.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.max(1, item.quantity + amount) }
          : item,
      ),
    )
  }

  function removeFromCart(productId: number) {
    setCart((currentCart) =>
      currentCart.filter((item) => item.product.id !== productId),
    )
  }

  return (
    <BrowserRouter>
      <Header />

      <Routes>
        <Route path="/" element={<CatalogPage />} />
        <Route
          path="/products/:id"
          element={<ProductPage onAddToCart={addToCart} />}
        />
        <Route
          path="/cart"
          element={
            <CartPage
              items={cart}
              onChangeQuantity={changeQuantity}
              onRemove={removeFromCart}
            />
          }
        />
        <Route path="/charities" element={<CharitiesPage />} />
        <Route
          path="/checkout"
          element={
            <CheckoutPage
              items={cart}
              onClearCart={() => setCart([])}
            />
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App