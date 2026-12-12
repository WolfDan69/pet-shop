import type { Charity } from '../../../entities/charity/model/charity'
import { parseMoney } from '../../../shared/lib/money'

export type CheckoutValues = {
  customerName: string
  email: string
  address: string
  donation: string
  charityId: string
}
export type CheckoutErrors = Partial<Record<keyof CheckoutValues, string>>

export function validateCheckout(values: CheckoutValues, charities: Charity[]): CheckoutErrors {
  const errors: CheckoutErrors = {}
  for (const [field, max] of [['customerName', 120], ['address', 500]] as const) {
    const text = values[field].trim()
    if (!text) errors[field] = field === 'customerName' ? 'Укажите имя получателя.' : 'Укажите адрес доставки.'
    else if (text.includes('\0')) errors[field] = 'Недопустимый нулевой символ в тексте.'
    else if (text.length > max) errors[field] = `Не более ${max} символов.`
  }
  const email = values.email.trim()
  if (!email) errors.email = 'Укажите email.'
  else if (email.length > 254 || email.includes('\0') || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Введите email в формате name@example.com.'
  }
  const donation = parseMoney(values.donation)
  if (donation === null) errors.donation = 'Введите сумму от 0 до 9 999 999 999,99 ₽, не более двух знаков после запятой.'
  else if (donation > 0 && !charities.some((charity) => charity.id === values.charityId)) {
    errors.charityId = 'Выберите организацию для пожертвования.'
  }
  return errors
}
