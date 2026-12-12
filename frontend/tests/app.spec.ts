import { test, expect } from '@playwright/test'
import type { Page, TestInfo } from '@playwright/test'
import path from 'node:path'
import { readFileSync } from 'node:fs'

async function screenshot(page: Page, name: string, info: TestInfo) {
  if (process.env.UPDATE_SCREENSHOTS) await page.screenshot({
    path: path.join('..', 'docs', 'screenshots', `${name}-${info.project.name}.png`), fullPage: true, animations: 'disabled',
  })
}

async function addFirst(page: Page) {
  await page.goto('/')
  await page.getByRole('article').first().getByRole('button', { name: 'В корзину' }).click()
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Корзина (1)' })).toBeVisible()
}

async function fillContacts(page: Page) {
  await page.getByLabel('Имя получателя').fill('Учебный покупатель')
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill('buyer@example.com')
  await page.getByLabel('Адрес доставки').fill('Учебная улица, 1')
}

test('catalog filtering, product navigation, history and fallback pages', async ({ page }, info) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await expect(page.getByRole('article')).toHaveCount(3)
  await screenshot(page, 'catalog', info)
  await page.getByLabel('Поиск товаров').fill('мяч')
  await expect(page.getByRole('article')).toHaveCount(1)
  await page.getByRole('link', { name: 'Подробнее' }).click()
  await expect(page).toHaveURL(/\/products\/2$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Мяч для собак')
  await screenshot(page, 'product', info)
  await page.goBack()
  await expect(page.getByLabel('Поиск товаров')).toHaveValue('мяч')
  await page.getByLabel('Поиск товаров').fill('неттакоготовара')
  await expect(page.getByText('По вашему запросу ничего не найдено')).toBeVisible()
  await page.getByRole('button', { name: 'Сбросить фильтры' }).click()
  await page.getByRole('combobox', { name: 'Категория' }).click()
  await page.getByRole('option', { name: 'Корма', exact: true }).click()
  await expect(page.getByRole('article')).toHaveCount(1)
  await page.getByRole('navigation').getByRole('link', { name: 'Помощь животным' }).click()
  await expect(page.getByRole('article')).toHaveCount(2)
  await screenshot(page, 'charities', info)
  await page.goto('/products/999')
  await expect(page.getByText('Товар не найден', { exact: true })).toBeVisible()
  await page.goto('/unknown')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Страница не найдена')
  await screenshot(page, 'not-found', info)
  expect(errors).toEqual([])
})

test('cart actions, reload, legacy storage and clear confirmation', async ({ page }, info) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem('pet-shop-cart-v1', JSON.stringify({ '1': 2 }))
      sessionStorage.setItem('seeded', 'true')
    }
  })
  await page.goto('/cart')
  await expect(page.getByText('2 шт.', { exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: /Итого:/ })).toContainText('1\u00a0780')
  await page.getByRole('button', { name: /^Увеличить количество/ }).click()
  await expect(page.getByText('3 шт.', { exact: true })).toBeVisible()
  await page.reload()
  await expect(page.getByText('3 шт.', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: /^Уменьшить количество/ }).click()
  await screenshot(page, 'cart', info)
  await page.getByRole('button', { name: 'Очистить корзину' }).click()
  await page.getByRole('button', { name: 'Отмена' }).click()
  await expect(page.getByRole('article')).toHaveCount(1)
  await page.getByRole('button', { name: 'Очистить корзину' }).click()
  await page.getByRole('button', { name: 'Удалить все', exact: true }).click()
  await expect(page.getByText('Ваша корзина пока пуста')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Ваша корзина пока пуста')).toBeVisible()
  await screenshot(page, 'cart-empty', info)
})

test('loading, network failure, retry and empty catalog', async ({ page }) => {
  let release!: () => void
  const wait = new Promise<void>((resolve) => { release = resolve })
  let failed = true
  await page.route('**/demo/products.json', async (route) => {
    await wait
    if (failed) await route.fulfill({ status: 503 })
    else await route.continue()
  })
  await page.goto('/')
  await expect(page.getByRole('status', { name: 'Загрузка данных' })).toBeVisible()
  release()
  await expect(page.getByRole('alert')).toContainText('Не удалось загрузить данные')
  failed = false
  await page.getByRole('button', { name: 'Повторить' }).click()
  await expect(page.getByRole('article')).toHaveCount(3)
  await page.unroute('**/demo/products.json')
  await page.route('**/demo/products.json', (route) => route.fulfill({ json: [] }))
  await page.reload()
  await expect(page.getByText('Товаров пока нет', { exact: true })).toBeVisible()
})

test('checkout field validation, donation, pending submission and saved receipt', async ({ page }, info) => {
  await addFirst(page)
  await page.getByRole('navigation').getByRole('link', { name: /Корзина/ }).click()
  await page.getByRole('link', { name: 'Оформить заказ', exact: true }).click()
  await page.getByRole('button', { name: 'Оформить учебный заказ' }).click()
  await expect(page.getByText('Укажите имя получателя.', { exact: true })).toBeVisible()
  await expect(page.getByText('Укажите email.', { exact: true })).toBeVisible()
  await fillContacts(page)
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill('bad')
  await page.getByRole('textbox', { name: 'Email', exact: true }).blur()
  await expect(page.getByText('Введите email в формате name@example.com.')).toBeVisible()
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill('buyer@example.com')
  await page.getByLabel('Пожертвование, ₽').fill('-1')
  await page.getByLabel('Пожертвование, ₽').blur()
  await expect(page.getByText(/Введите сумму от 0 до/)).toBeVisible()
  await page.getByLabel('Пожертвование, ₽').fill('100,50')
  await page.getByRole('button', { name: 'Оформить учебный заказ' }).click()
  await expect(page.getByText('Выберите организацию для пожертвования.')).toBeVisible()
  await expect(page.getByRole('combobox', { name: 'Благотворительная организация' })).toBeFocused()
  await page.getByLabel('Пожертвование, ₽').fill('0')
  await expect(page.getByText('Выберите организацию для пожертвования.')).toHaveCount(0)
  await expect(page.getByText('Проверьте выделенные поля формы.')).toHaveCount(0)
  await page.getByLabel('Пожертвование, ₽').fill('100,50')
  await page.getByRole('combobox', { name: 'Благотворительная организация' }).click()
  await page.getByRole('option', { name: /Тёплый дом/ }).click()
  await expect(page.getByText(/Итого: 990,50/)).toBeVisible()
  await screenshot(page, 'checkout', info)

  let release!: () => void
  const wait = new Promise<void>((resolve) => { release = resolve })
  let requests = 0
  await page.route('**/demo/checkout.json', async (route) => { requests++; await wait; await route.continue() })
  await page.getByRole('button', { name: 'Оформить учебный заказ' }).click()
  await expect(page.getByRole('button', { name: 'Оформляем…' })).toBeDisabled()
  await expect(page.getByLabel('Имя получателя')).toBeDisabled()
  await expect.poll(() => requests).toBe(1)
  release()
  await expect(page).toHaveURL(/\/order-success$/)
  await expect(page.getByText(/Итого: 990,50/)).toBeVisible()
  await expect(page.getByText(/Организация: Тёплый дом/)).toBeVisible()
  await screenshot(page, 'order-success', info)
  await page.reload()
  await expect(page.getByText(/Итого: 990,50/)).toBeVisible()
  await page.getByRole('navigation').getByRole('link', { name: 'Корзина (0)' }).click()
  await expect(page.getByText('Ваша корзина пока пуста')).toBeVisible()
})

test('failed submission keeps cart and allows retry without donation', async ({ page }) => {
  let failed = true
  await page.route('**/demo/checkout.json', (route) => failed ? route.fulfill({ status: 503 }) : route.continue())
  await addFirst(page)
  await page.goto('/checkout')
  await fillContacts(page)
  await page.getByRole('button', { name: 'Оформить учебный заказ' }).click()
  await expect(page.getByText(/Не удалось загрузить данные/)).toBeVisible()
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Корзина (1)' })).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Email', exact: true })).toHaveValue('buyer@example.com')
  failed = false
  await page.getByRole('button', { name: 'Оформить учебный заказ' }).click()
  await expect(page).toHaveURL(/\/order-success$/)
  await expect(page.getByText(/Итого: 890/)).toBeVisible()
  await expect(page.getByText(/Организация:/)).toHaveCount(0)
})

test('empty charities do not block purchases without donations', async ({ page }) => {
  await page.route('**/demo/charities.json', (route) => route.fulfill({ json: [] }))
  await page.goto('/charities')
  await expect(page.getByText('Организаций пока нет')).toBeVisible()
  await addFirst(page)
  await page.goto('/checkout')
  await fillContacts(page)
  await page.getByLabel('Пожертвование, ₽').fill('10')
  await expect(page.getByText(/Сейчас нет организаций/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Оформить учебный заказ' })).toBeDisabled()
  await page.getByLabel('Пожертвование, ₽').fill('0')
  await page.getByRole('button', { name: 'Оформить учебный заказ' }).click()
  await expect(page).toHaveURL(/\/order-success$/)
})

test('corrupted storage, empty checkout and narrow screens remain usable', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('pet-shop-cart-v1', '{broken')
    sessionStorage.setItem('pet-shop-last-order-v1', '{broken')
  })
  await page.goto('/checkout')
  await expect(page.getByText('Корзина пуста', { exact: true })).toBeVisible()
  await page.goto('/order-success')
  await expect(page.getByText('Нет данных о заказе')).toBeVisible()
  await page.goto('/')
  await expect(page.getByRole('article')).toHaveCount(3)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const duration = await page.locator('main').evaluate((element) => getComputedStyle(element).animationDuration)
  expect(Number.parseFloat(duration)).toBeLessThan(0.01)
})

test('individual removal and quantity limits work in the browser', async ({ page }) => {
  await addFirst(page)
  await page.goto('/cart')
  await expect(page.getByRole('button', { name: /^Уменьшить количество/ })).toBeDisabled()
  await page.getByRole('button', { name: /^Удалить:/ }).click()
  await expect(page.getByText('Ваша корзина пока пуста')).toBeVisible()
  await page.evaluate(() => localStorage.setItem('pet-shop-cart-v1', JSON.stringify({ '1': 10000 })))
  await page.reload()
  await expect(page.getByRole('button', { name: /^Увеличить количество/ })).toBeDisabled()
  await expect(page.getByText('10000 шт.', { exact: true })).toBeVisible()
})

test('charity loading error can be retried', async ({ page }) => {
  let failed = true
  await page.route('**/demo/charities.json', (route) => failed ? route.fulfill({ status: 503 }) : route.continue())
  await page.goto('/charities')
  await expect(page.getByText(/Не удалось загрузить данные/)).toBeVisible()
  failed = false
  await page.getByRole('button', { name: 'Повторить' }).click()
  await expect(page.getByRole('article')).toHaveCount(2)
})

test('storage denial shows a warning but cart stays usable', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException('Denied', 'SecurityError') }
  })
  await addFirst(page)
  await expect(page.getByText(/Браузер не разрешает сохранить корзину/)).toBeVisible()
  await page.getByRole('navigation').getByRole('link', { name: 'Корзина (1)' }).click()
  await expect(page.getByText('1 шт.', { exact: true })).toBeVisible()
})

test('invalid history state is ignored instead of breaking confirmation', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/order-success')
  await page.evaluate(() => {
    history.replaceState({ usr: { receipt: { id: 'incomplete' } }, key: 'audit', idx: 0 }, '', '/order-success')
  })
  await page.reload()
  await expect(page.getByText('Нет данных о заказе')).toBeVisible()
  expect(errors).toEqual([])
})

test('inconsistent stored receipt does not display incorrect totals', async ({ page }) => {
  const products = JSON.parse(readFileSync('public/demo/products.json', 'utf8'))
  await page.goto('/')
  await page.evaluate((product) => {
    sessionStorage.setItem('pet-shop-last-order-v1', JSON.stringify({
      id: 'inconsistent', createdAt: new Date().toISOString(), items: [{ product, quantity: 1 }],
      subtotal: 1, total: 1, donation: 0, charityName: null,
    }))
  }, products[0])
  await page.goto('/order-success')
  await expect(page.getByText('Нет данных о заказе')).toBeVisible()
})

test('duplicate data identifiers show an error and support retry', async ({ page }) => {
  for (const [file, routePath, count] of [['products.json', '/', 3], ['charities.json', '/charities', 2]] as const) {
    const records = JSON.parse(readFileSync(`public/demo/${file}`, 'utf8'))
    let duplicate = true
    await page.route(`**/demo/${file}`, (route) => duplicate
      ? route.fulfill({ json: [records[0], records[0]] })
      : route.continue())
    await page.goto(routePath)
    await expect(page.getByText(/повторяются идентификаторы/)).toBeVisible()
    duplicate = false
    await page.getByRole('button', { name: 'Повторить' }).click()
    await expect(page.getByRole('article')).toHaveCount(count)
    await page.unroute(`**/demo/${file}`)
  }
})
