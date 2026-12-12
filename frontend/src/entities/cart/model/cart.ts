import type { Product } from '../../product/model/product'
import { toCents } from '../../../shared/lib/money'

export const MAX_QUANTITY = 10_000
export type CartItem = { product: Product; quantity: number }
export type Quantities = Record<string, number>
export type CartAction =
  | { type: 'add'; productId: number }
  | { type: 'change'; productId: number; delta: number }
  | { type: 'remove'; productId: number }
  | { type: 'clear' }

export function cartReducer(state: Quantities, action: CartAction): Quantities {
  if (action.type === 'clear') return {}
  const key = String(action.productId)
  if (action.type === 'remove') {
    const result = { ...state }
    delete result[key]
    return result
  }
  const delta = action.type === 'add' ? 1 : action.delta
  const next = Math.min(MAX_QUANTITY, Math.max(1, (state[key] ?? 0) + delta))
  return { ...state, [key]: next }
}

export function cartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + toCents(item.product.price) * item.quantity, 0) / 100
}
