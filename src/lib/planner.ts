// Builds a day-by-day itinerary from the built-in data. Plain rules, no AI key needed,
// so it works for everyone, offline, every time.
import type { Climate, Destination, Interest, Place } from '../data/destinations'

export type Budget = 'budget' | 'moderate' | 'comfort'

export interface PlanInput {
  destination: Destination
  days: number
  month: number // 1-12
  budget: Budget
  interests: Interest[]
}

export interface PlanItem {
  name: string
  note: string
  cost: number
  length: 1 | 2
}

export interface DayPlan {
  day: number
  title: string
  items: PlanItem[]
}

export interface Season {
  status: 'best' | 'ok' | 'avoid'
  message: string
}

export interface CostBreakdown {
  stay: number
  food: number
  localTravel: number
  activities: number
  total: number
}

export interface Plan {
  destination: Destination
  days: DayPlan[]
  climate: Climate
  season: Season
  cost: CostBreakdown
}

export const MIN_DAYS = 1
export const MAX_DAYS = 14

/** Per person, per day, in INR, before the destination's cost factor. */
export const DAILY_COST: Record<Budget, { stay: number; food: number; localTravel: number }> = {
  budget: { stay: 600, food: 450, localTravel: 300 },
  moderate: { stay: 1800, food: 900, localTravel: 700 },
  comfort: { stay: 4500, food: 1800, localTravel: 1500 },
}

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

const round50 = (n: number) => Math.round(n / 50) * 50

export function clampDays(days: number): number {
  if (!Number.isFinite(days)) return MIN_DAYS
  return Math.min(MAX_DAYS, Math.max(MIN_DAYS, Math.round(days)))
}

/** Places sorted by how many of your interests they match; ties keep the data order. */
export function rankPlaces(places: Place[], interests: Interest[]): Place[] {
  const score = (p: Place) => p.tags.filter((t) => interests.includes(t)).length
  return places
    .map((p, i) => ({ p, i, s: score(p) }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => x.p)
}

export function season(d: Destination, month: number): Season {
  const climate = d.climate[month - 1]
  const name = MONTHS[month - 1]
  if (d.highAltitude && !d.bestMonths.includes(month)) {
    return { status: 'avoid', message: `${name} is off-season in ${d.name}: roads and passes may be closed by snow.` }
  }
  if (climate === 'monsoon') {
    return { status: 'avoid', message: `${name} is monsoon in ${d.name}: expect heavy rain, landslides or rough sea, and some activities closed.` }
  }
  if (climate === 'hot' && (d.kind === 'desert' || d.kind === 'city' || d.id === 'hampi')) {
    return { status: 'avoid', message: `${name} is very hot in ${d.name}. Go out early morning and evening only.` }
  }
  if (d.bestMonths.includes(month)) {
    return { status: 'best', message: `${name} is one of the best months to visit ${d.name}.` }
  }
  return { status: 'ok', message: `${name} works for ${d.name}, but it is not peak season.` }
}

const REST: PlanItem = {
  name: 'Rest and acclimatize',
  note: 'High altitude: take it easy, drink plenty of water and avoid exertion on the first day.',
  cost: 0,
  length: 2,
}

const freeTime = (d: Destination): PlanItem => ({
  name: `Free time in ${d.name}`,
  note: 'Revisit a favourite spot, try local food, or just rest.',
  cost: 0,
  length: 1,
})

export function buildPlan(input: PlanInput): Plan {
  const { destination: d, budget, interests } = input
  const days = clampDays(input.days)
  const month = Math.min(12, Math.max(1, Math.round(input.month)))

  // Two half-day slots per day. Arrival and departure days are lighter.
  const capacity = Array.from({ length: days }, (_, i) => {
    if (days === 1) return 2
    if (i === 0) return d.highAltitude ? 0 : 1
    if (d.highAltitude && i === 1) return 1 // still adjusting to altitude
    if (i === days - 1) return 1
    return 2
  })
  const plans: DayPlan[] = capacity.map((_, i) => ({
    day: i + 1,
    title: days === 1 ? 'Day trip' : i === 0 ? 'Arrive and settle in' : i === days - 1 ? 'Last day and departure' : 'Explore',
    items: [],
  }))
  if (d.highAltitude && days > 1) plans[0].items.push(REST)

  const left = [...capacity]
  for (const place of rankPlaces(d.places, interests)) {
    const day = left.findIndex((free) => free >= place.length)
    if (day === -1) continue
    plans[day].items.push({ name: place.name, note: place.note, cost: place.cost, length: place.length })
    left[day] -= place.length
  }
  left.forEach((free, i) => {
    if (free > 0) plans[i].items.push(freeTime(d))
  })

  const base = DAILY_COST[budget]
  const nights = Math.max(0, days - 1)
  const stay = round50(base.stay * d.costFactor * nights)
  const food = round50(base.food * d.costFactor * days)
  const localTravel = round50(base.localTravel * d.costFactor * days)
  const activities = plans.flatMap((p) => p.items).reduce((sum, item) => sum + item.cost, 0)

  return {
    destination: d,
    days: plans,
    climate: d.climate[month - 1],
    season: season(d, month),
    cost: { stay, food, localTravel, activities, total: stay + food + localTravel + activities },
  }
}

export const formatINR = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN')

export const SHORT_MONTHS = MONTHS.map((m) => m.slice(0, 3))

/** [3,4,5,10] -> "Mar–May, Oct". Runs wrap over the new year: [11,12,1,2] -> "Nov–Feb". */
export function monthRanges(months: number[]): string {
  const set = new Set(months)
  if (set.size === 0) return '—'
  if (set.size === 12) return 'All year'
  const prev = (m: number) => (m === 1 ? 12 : m - 1)
  const next = (m: number) => (m === 12 ? 1 : m + 1)
  const runs: string[] = []
  for (let m = 1; m <= 12; m++) {
    if (!set.has(m) || set.has(prev(m))) continue
    let end = m
    while (set.has(next(end))) end = next(end)
    runs.push(m === end ? SHORT_MONTHS[m - 1] : `${SHORT_MONTHS[m - 1]}–${SHORT_MONTHS[end - 1]}`)
  }
  return runs.join(', ')
}

/** Rough budget-traveller spend per day (stay, food, local travel) for a destination. */
export function perDayFrom(d: Destination): number {
  const b = DAILY_COST.budget
  return round50((b.stay + b.food + b.localTravel) * d.costFactor)
}
