import { fetchDemo } from '../../../shared/api/demoClient'
import { isRecord } from '../../../shared/lib/guards'

export async function submitDemoOrder(signal: AbortSignal): Promise<void> {
  const result = await fetchDemo('checkout.json', signal)
  if (!isRecord(result) || result.accepted !== true) {
    throw new Error('Не удалось оформить учебный заказ. Корзина сохранена, попробуйте ещё раз.')
  }
}
