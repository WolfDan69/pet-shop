import type { CartItem } from '../../cart/model/cart'
import { cartSubtotal } from '../../cart/model/cart'
import { toCents } from '../../../shared/lib/money'

export function calculateOrderTotals(items: CartItem[], donation: number) {
  const subtotal = cartSubtotal(items)
  return { subtotal, total: (toCents(subtotal) + toCents(donation)) / 100 }
}
