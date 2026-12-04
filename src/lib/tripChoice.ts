// The trip choices (where, how long, when, budget, interests), kept in the URL so a plan
// or packing list can be shared as a link.
import { useSearchParams } from 'react-router-dom'
import { DESTINATIONS, type Interest } from '../data/destinations'
import { clampDays, type Budget } from './planner'

const THIS_MONTH = new Date().getMonth() + 1

export const INTERESTS: { id: Interest; label: string }[] = [
  { id: 'nature', label: '🌿 Nature' },
  { id: 'adventure', label: '🧗 Adventure' },
  { id: 'culture', label: '🛕 Culture' },
  { id: 'food', label: '🍜 Food' },
  { id: 'nightlife', label: '🌙 Nightlife' },
  { id: 'relax', label: '🧘 Relax' },
]

export const BUDGETS: { id: Budget; label: string }[] = [
  { id: 'budget', label: 'Budget (hostels)' },
  { id: 'moderate', label: 'Moderate' },
  { id: 'comfort', label: 'Comfort' },
]

export interface TripChoice {
  destinationId: string
  days: number
  month: number
  budget: Budget
  interests: Interest[]
}

export function useTripChoice(): [TripChoice, (c: Partial<TripChoice>) => void] {
  const [params, setParams] = useSearchParams()
  const d = params.get('d')
  const m = Number(params.get('m'))
  const b = params.get('b') as Budget | null
  const choice: TripChoice = {
    destinationId: DESTINATIONS.some((x) => x.id === d) ? (d as string) : DESTINATIONS[0].id,
    days: clampDays(Number(params.get('days') ?? 4)),
    month: m >= 1 && m <= 12 ? m : THIS_MONTH,
    budget: b && BUDGETS.some((x) => x.id === b) ? b : 'budget',
    interests: (params.get('i') ?? '').split(',').filter((x): x is Interest => INTERESTS.some((i) => i.id === x)),
  }
  const update = (c: Partial<TripChoice>) => {
    const next = { ...choice, ...c }
    setParams({
      d: next.destinationId, days: String(next.days), m: String(next.month), b: next.budget,
      i: next.interests.join(','),
    }, { replace: true })
  }
  return [choice, update]
}

export const choiceQuery = (c: TripChoice) =>
  new URLSearchParams({ d: c.destinationId, days: String(c.days), m: String(c.month), b: c.budget, i: c.interests.join(',') }).toString()
