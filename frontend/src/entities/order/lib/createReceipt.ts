import type { CartItem } from '../../cart/model/cart'
import { cartSubtotal } from '../../cart/model/cart'
import type { OrderReceipt } from '../model/order'
import { toCents } from '../../../shared/lib/money'

export function createReceipt(items: CartItem[], donation: number, charityName: string | null): OrderReceipt {
  const subtotal = cartSubtotal(items)
  return {
    id: crypto.randomUUID(), createdAt: new Date().toISOString(),
    items: items.map((item) => ({ ...item, product: { ...item.product } })),
    subtotal, donation, charityName,
    total: (toCents(subtotal) + toCents(donation)) / 100,
  }
}
