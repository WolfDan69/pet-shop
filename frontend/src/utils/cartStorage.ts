import { products } from '../data/products'
import type { CartItem } from '../types/cart'

const STORAGE_KEY = 'pet-shop-cart-v1'

export function loadCart(): CartItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (!saved) {
      return []
    }

    const data: unknown = JSON.parse(saved)

    if (typeof data !== 'object' || data === null || Array.isArray(data)) {
      return []
    }

    const quantities = data as Record<string, unknown>
    const cart: CartItem[] = []

    for (const product of products) {
      const quantity = quantities[String(product.id)]

      if (
        typeof quantity === 'number' &&
        Number.isSafeInteger(quantity) &&
        quantity > 0
      ) {
        cart.push({ product, quantity })
      }
    }

    return cart
  } catch {
    console.warn('Не удалось загрузить корзину из браузера.')
    return []
  }
}

export function saveCart(cart: CartItem[]): void {
  try {
    const quantities = Object.fromEntries(
      cart.map((item) => [item.product.id, item.quantity]),
    )

    localStorage.setItem(STORAGE_KEY, JSON.stringify(quantities))
  } catch {
    console.warn('Не удалось сохранить корзину в браузере.')
  }
}