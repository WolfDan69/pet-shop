import { useQuery } from '@tanstack/react-query'
import { fetchDemo, readCollection } from '../../../shared/api/demoClient'
import { isProduct } from '../model/product'

export function useProducts() {
  return useQuery({
    queryKey: ['products'],
    queryFn: async ({ signal }) => readCollection(await fetchDemo('products.json', signal), isProduct),
  })
}
