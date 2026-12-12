import { useQuery } from '@tanstack/react-query'
import { fetchDemo, readCollection } from '../../../shared/api/demoClient'
import { isCharity } from '../model/charity'

export function useCharities() {
  return useQuery({
    queryKey: ['charities'],
    queryFn: async ({ signal }) => readCollection(await fetchDemo('charities.json', signal), isCharity),
  })
}
