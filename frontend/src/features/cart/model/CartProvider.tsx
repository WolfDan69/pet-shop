import { useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import { useProducts } from '../../../entities/product/api/useProducts'
import { CartContext } from './context'
import { dispatchCart, getCartSnapshot, subscribeCart } from './store'

export function CartProvider({ children }: { children: ReactNode }) {
  const { quantities, storageError } = useSyncExternalStore(subscribeCart, getCartSnapshot)
  const products = useProducts()

  const items = (products.data ?? [])
    .filter((product) => quantities[String(product.id)] > 0)
    .map((product) => ({ product, quantity: quantities[String(product.id)] }))

  return (
    <CartContext.Provider value={{
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      loading: products.isPending,
      error: products.isError ? products.error : null,
      storageError,
      retry: () => { void products.refetch() },
      add: (product) => dispatchCart({ type: 'add', productId: product.id }),
      change: (productId, delta) => dispatchCart({ type: 'change', productId, delta }),
      remove: (productId) => dispatchCart({ type: 'remove', productId }),
      clear: () => dispatchCart({ type: 'clear' }),
    }}>
      {children}
    </CartContext.Provider>
  )
}
