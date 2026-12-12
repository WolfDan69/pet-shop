import { isRecord, isText } from '../../../shared/lib/guards'

export type Charity = {
  id: string
  name: string
  description: string
  activities: string
  needs: string[]
}

export function isCharity(value: unknown): value is Charity {
  return isRecord(value) && isText(value.id) && isText(value.name)
    && isText(value.description) && isText(value.activities)
    && Array.isArray(value.needs) && value.needs.every(isText)
}
