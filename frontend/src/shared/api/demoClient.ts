export async function fetchDemo(path: string, signal?: AbortSignal): Promise<unknown> {
  try {
    const response = await fetch(`/demo/${path}`, { signal, cache: path === 'checkout.json' ? 'no-store' : 'default' })
    if (!response.ok) throw new Error('HTTP error')
    return await response.json()
  } catch (error) {
    if (signal?.aborted) throw error
    throw new Error('Не удалось загрузить данные. Проверьте соединение и повторите попытку.')
  }
}

export function readCollection<T extends { id: string | number }>(data: unknown, guard: (item: unknown) => item is T): T[] {
  if (!Array.isArray(data) || !data.every(guard)) {
    throw new Error('Получены некорректные данные. Попробуйте загрузить их снова.')
  }
  if (new Set(data.map((item) => item.id)).size !== data.length) {
    throw new Error('В загруженных данных повторяются идентификаторы. Попробуйте загрузить их снова.')
  }
  return data
}
