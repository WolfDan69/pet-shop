import type { OrderReceipt } from '../model/order'
import { isOrderReceipt } from '../model/order'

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
    return isOrderReceipt(data) ? data : null
  } catch {
    return null
  }
}
