import { createContext, useContext } from 'react'
import type { CartItem } from '../../../entities/cart/model/cart'
import type { Product } from '../../../entities/product/model/product'

export type CartContextValue = {
  items: CartItem[]
  count: number
  loading: boolean
  error: Error | null
  storageError: boolean
  retry: () => void
  add: (product: Product) => void
  change: (productId: number, delta: number) => void
  remove: (productId: number) => void
  clear: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)

export function useCart(): CartContextValue {
  const cart = useContext(CartContext)
  if (!cart) throw new Error('CartProvider is missing')
  return cart
}
