import { test, expect } from '@playwright/test'
import { cartReducer, cartSubtotal, MAX_QUANTITY } from '../src/entities/cart/model/cart'
import { parseMoney } from '../src/shared/lib/money'
import { validateCheckout } from '../src/features/checkout/model/validation'
import type { CheckoutValues } from '../src/features/checkout/model/validation'
import { readCollection } from '../src/shared/api/demoClient'
import { isProduct } from '../src/entities/product/model/product'
import { createReceipt } from '../src/entities/order/lib/createReceipt'
import { isOrderReceipt } from '../src/entities/order/model/order'
import { calculateOrderTotals } from '../src/entities/order/model/totals'
import { filterProducts } from '../src/features/catalog-filter/model/filterProducts'

const product = { id: 1, name: 'Корм', category: 'Корма', description: 'Описание', price: 0.1 }
const valid: CheckoutValues = { customerName: 'Иван', email: 'buyer@example.com', address: 'Улица, 1', donation: '0', charityId: '' }
const charity = { id: 'demo', name: 'Приют', description: 'Описание', activities: 'Помощь', needs: [] }

test('cart quantities stay bounded and transitions do not mutate old state', () => {
  const initial = { '1': 1 }
  expect(cartReducer(initial, { type: 'add', productId: 1 })).toEqual({ '1': 2 })
  expect(initial).toEqual({ '1': 1 })
  expect(cartReducer(initial, { type: 'change', productId: 1, delta: -1 })).toEqual(initial)
  expect(cartReducer({ '1': MAX_QUANTITY }, { type: 'add', productId: 1 })).toEqual({ '1': MAX_QUANTITY })
  expect(cartReducer(initial, { type: 'remove', productId: 1 })).toEqual({})
  expect(cartReducer(initial, { type: 'clear' })).toEqual({})
  expect(cartSubtotal([{ product, quantity: 3 }])).toBe(0.3)
})

test('donation parsing accepts kopecks and rejects malformed or oversized amounts', () => {
  for (const [input, expected] of [['', 0], ['0', 0], ['100,50', 100.5], ['9.99', 9.99]] as const) {
    expect(parseMoney(input)).toBe(expected)
  }
  for (const value of ['-1', 'NaN', 'Infinity', '1e3', '1.001', '10000000000', 'Bad\0']) expect(parseMoney(value)).toBeNull()
})

test('checkout validates contacts, lengths, nul and organization only when donating', () => {
  expect(validateCheckout(valid, [])).toEqual({})
  expect(validateCheckout({ ...valid, customerName: '   ', email: 'bad', address: '' }, [])).toMatchObject({
    customerName: expect.any(String), email: expect.any(String), address: expect.any(String),
  })
  expect(validateCheckout({ ...valid, customerName: 'A'.repeat(121) }, []).customerName).toBeTruthy()
  expect(validateCheckout({ ...valid, address: 'Bad\0' }, []).address).toBeTruthy()
  expect(validateCheckout({ ...valid, donation: '10' }, [charity]).charityId).toBeTruthy()
  expect(validateCheckout({ ...valid, donation: '10', charityId: 'unknown' }, [charity]).charityId).toBeTruthy()
  expect(validateCheckout({ ...valid, donation: '10,50', charityId: 'demo' }, [charity])).toEqual({})
  expect(validateCheckout({ ...valid, charityId: 'unknown' }, [])).toEqual({})
})

test('malformed demo data is rejected instead of crashing the page', () => {
  expect(() => readCollection({}, isProduct)).toThrow()
  expect(() => readCollection([{ ...product, price: -1 }], isProduct)).toThrow()
  expect(() => readCollection([product, product], isProduct)).toThrow(/идентификаторы/)
  expect(readCollection([product], isProduct)).toEqual([product])
})

test('receipt validation rejects broken snapshots and mismatched totals', () => {
  const receipt = createReceipt([{ product, quantity: 3 }], 10.5, 'Приют')
  expect(isOrderReceipt(receipt)).toBe(true)
  for (const invalid of [
    { ...receipt, createdAt: 'broken' },
    { ...receipt, total: receipt.total + 1 },
    { ...receipt, subtotal: 100 },
    { ...receipt, charityName: null },
    { ...receipt, items: [receipt.items[0], receipt.items[0]] },
    { ...receipt, donation: 0.001 },
    { ...receipt, items: [{ product, quantity: 0 }] },
    { id: 'broken' },
  ]) expect(isOrderReceipt(invalid)).toBe(false)
  expect(isOrderReceipt(createReceipt([{ product, quantity: 1 }], 0, null))).toBe(true)
})

test('displayed totals and receipt use the same kopeck calculation', () => {
  const items = [{ product, quantity: 3 }]
  const totals = calculateOrderTotals(items, 0.2)
  const receipt = createReceipt(items, 0.2, 'Приют')
  expect(totals).toEqual({ subtotal: 0.3, total: 0.5 })
  expect(receipt.subtotal).toBe(totals.subtotal)
  expect(receipt.total).toBe(totals.total)
})

test('search and category filters combine without changing source products', () => {
  const data = [product, { ...product, id: 2, name: 'Мяч', category: 'Игрушки' }]
  expect(filterProducts(data, '  МЯЧ  ', '')).toEqual([data[1]])
  expect(filterProducts(data, 'мяч', 'Корма')).toEqual([])
  expect(filterProducts(data, '', 'Корма')).toEqual([product])
  expect(data).toHaveLength(2)
})
