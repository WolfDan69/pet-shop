import type { Quantities } from '../model/cart'
import { MAX_QUANTITY } from '../model/cart'
import { isRecord } from '../../../shared/lib/guards'

const KEY = 'pet-shop-cart-v1'

export function loadQuantities(): Quantities {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    if (!isRecord(data)) return {}
    return Object.fromEntries(Object.entries(data).filter(([id, quantity]) => (
      /^\d+$/.test(id) && Number.isSafeInteger(Number(id)) && Number(id) > 0
      && typeof quantity === 'number' && Number.isInteger(quantity) && quantity > 0 && quantity <= MAX_QUANTITY
    ))) as Quantities
  } catch {
    return {}
  }
}

export function saveQuantities(items: Quantities): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(items))
    return true
  } catch {
    return false
  }
}
