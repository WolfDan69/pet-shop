export const MAX_MONEY = 9_999_999_999.99

export function formatMoney(value: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency', currency: 'RUB', maximumFractionDigits: 2,
  }).format(value)
}

export function parseMoney(value: string): number | null {
  const normalized = value.trim().replace(',', '.')
  if (normalized === '') return 0
  if (!/^\d{1,10}(\.\d{1,2})?$/.test(normalized)) return null
  const result = Number(normalized)
  return Number.isFinite(result) && result <= MAX_MONEY ? result : null
}

export function toCents(value: number): number {
  return Math.round(value * 100)
}
