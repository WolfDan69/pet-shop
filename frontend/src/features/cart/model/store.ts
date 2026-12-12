import { cartReducer } from '../../../entities/cart/model/cart'
import type { CartAction } from '../../../entities/cart/model/cart'
import { loadQuantities, saveQuantities } from '../../../entities/cart/lib/storage'

let snapshot = { quantities: loadQuantities(), storageError: false }
const listeners = new Set<() => void>()

export function getCartSnapshot() {
  return snapshot
}

export function subscribeCart(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function dispatchCart(action: CartAction) {
  const quantities = cartReducer(snapshot.quantities, action)
  snapshot = { quantities, storageError: !saveQuantities(quantities) }
  listeners.forEach((listener) => listener())
}
