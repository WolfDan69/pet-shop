import type { OrderReceipt } from '../model/order'
import { isRecord, isText } from '../../../shared/lib/guards'
import { isProduct } from '../../product/model/product'
import { MAX_QUANTITY } from '../../cart/model/cart'

const KEY = 'pet-shop-last-order-v1'

export function saveReceipt(order: OrderReceipt): boolean {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(order))
    return true
  } catch {
    return false
  }
}

export function loadReceipt(): OrderReceipt | null {
  try {
    const data: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? 'null')
    if (!isRecord(data) || !isText(data.id) || !isText(data.createdAt)
      || !Array.isArray(data.items) || data.items.length === 0
      || !data.items.every((item) => isRecord(item) && isProduct(item.product)
        && Number.isInteger(item.quantity) && Number(item.quantity) > 0 && Number(item.quantity) <= MAX_QUANTITY)
      || ![data.subtotal, data.donation, data.total].every((value) => typeof value === 'number' && Number.isFinite(value) && value >= 0)
      || !(data.charityName === null || isText(data.charityName))) return null
    return data as unknown as OrderReceipt
  } catch {
    return null
  }
}
