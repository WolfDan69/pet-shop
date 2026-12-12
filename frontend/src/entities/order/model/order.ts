import type { CartItem } from '../../cart/model/cart'

export type OrderReceipt = {
  id: string
  createdAt: string
  items: CartItem[]
  subtotal: number
  donation: number
  charityName: string | null
  total: number
}
