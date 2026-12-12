import type { CartItem } from '../../cart/model/cart'
import { isCartItem } from '../../cart/model/cart'
import { isRecord, isText } from '../../../shared/lib/guards'
import { MAX_MONEY, toCents } from '../../../shared/lib/money'
import { calculateOrderTotals } from './totals'

export type OrderReceipt = {
  id: string
  createdAt: string
  items: CartItem[]
  subtotal: number
  donation: number
  charityName: string | null
  total: number
}

export function isOrderReceipt(value: unknown): value is OrderReceipt {
  if (!isRecord(value) || !isText(value.id) || !isText(value.createdAt)
    || !Number.isFinite(Date.parse(value.createdAt))
    || !Array.isArray(value.items) || value.items.length === 0 || !value.items.every(isCartItem)
    || typeof value.donation !== 'number' || !Number.isFinite(value.donation)
    || value.donation < 0 || value.donation > MAX_MONEY || toCents(value.donation) / 100 !== value.donation
    || !(value.donation > 0 ? isText(value.charityName) : value.charityName === null)) return false

  if (new Set(value.items.map((item) => item.product.id)).size !== value.items.length) return false
  const totals = calculateOrderTotals(value.items, value.donation)
  return value.subtotal === totals.subtotal && value.total === totals.total
}
