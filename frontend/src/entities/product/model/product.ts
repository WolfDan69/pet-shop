import { isRecord, isText } from '../../../shared/lib/guards'
import { MAX_MONEY } from '../../../shared/lib/money'

export type Product = {
  id: number
  name: string
  category: string
  description: string
  price: number
}

export function isProduct(value: unknown): value is Product {
  return isRecord(value) && Number.isSafeInteger(value.id) && Number(value.id) > 0
    && isText(value.name) && isText(value.category) && isText(value.description)
    && typeof value.price === 'number' && Number.isFinite(value.price)
    && value.price >= 0 && value.price <= MAX_MONEY
}
