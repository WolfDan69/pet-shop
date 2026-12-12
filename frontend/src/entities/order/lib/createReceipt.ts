import type { CartItem } from '../../cart/model/cart'
import type { OrderReceipt } from '../model/order'
import { calculateOrderTotals } from '../model/totals'

export function createReceipt(items: CartItem[], donation: number, charityName: string | null): OrderReceipt {
  return {
    id: crypto.randomUUID(), createdAt: new Date().toISOString(),
    items: items.map((item) => ({ ...item, product: { ...item.product } })),
    donation, charityName,
    ...calculateOrderTotals(items, donation),
  }
}
