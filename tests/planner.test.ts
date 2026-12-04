import { describe, expect, it } from 'vitest'
import { DESTINATIONS, findDestination } from '../src/data/destinations'
import { buildPlan, clampDays, MAX_DAYS, rankPlaces, season } from '../src/lib/planner'

const goa = findDestination('goa')!
const leh = findDestination('leh')!

describe('data', () => {
  it('every destination is complete', () => {
    const ids = new Set<string>()
    for (const d of DESTINATIONS) {
      expect(ids.has(d.id)).toBe(false)
      ids.add(d.id)
      expect(d.climate).toHaveLength(12)
      expect(d.places.length).toBeGreaterThanOrEqual(5)
      expect(d.bestMonths.every((m) => m >= 1 && m <= 12)).toBe(true)
      expect(d.climate.every(Boolean)).toBe(true)
    }
  })
})

describe('buildPlan', () => {
  it('makes one entry per day for every destination, month and length', () => {
    for (const d of DESTINATIONS) {
      for (const days of [1, 2, 3, 7, MAX_DAYS]) {
        for (const month of [1, 7, 12]) {
          const plan = buildPlan({ destination: d, days, month, budget: 'budget', interests: [] })
          expect(plan.days).toHaveLength(days)
          for (const day of plan.days) expect(day.items.length).toBeGreaterThan(0)
          expect(plan.cost.total).toBe(plan.cost.stay + plan.cost.food + plan.cost.localTravel + plan.cost.activities)
        }
      }
    }
  })

  it('never visits the same place twice', () => {
    const plan = buildPlan({ destination: goa, days: 14, month: 1, budget: 'budget', interests: [] })
    const names = plan.days.flatMap((d) => d.items.map((i) => i.name)).filter((n) => !n.startsWith('Free time'))
    expect(new Set(names).size).toBe(names.length)
  })

  it('does not overfill a day', () => {
    for (const d of DESTINATIONS) {
      const plan = buildPlan({ destination: d, days: 5, month: 3, budget: 'budget', interests: ['adventure'] })
      for (const day of plan.days) expect(day.items.reduce((s, i) => s + i.length, 0)).toBeLessThanOrEqual(2)
    }
  })

  it('puts places you like first', () => {
    const plan = buildPlan({ destination: goa, days: 2, month: 1, budget: 'budget', interests: ['adventure'] })
    const first = plan.days.flatMap((d) => d.items)[0]
    expect(goa.places.find((p) => p.name === first.name)?.tags).toContain('adventure')
  })

  it('rests on day one at high altitude', () => {
    const plan = buildPlan({ destination: leh, days: 5, month: 7, budget: 'budget', interests: [] })
    expect(plan.days[0].items[0].name).toMatch(/acclimatize/i)
  })

  it('costs more for comfort than budget, and no stay for a day trip', () => {
    const cheap = buildPlan({ destination: goa, days: 4, month: 1, budget: 'budget', interests: [] })
    const posh = buildPlan({ destination: goa, days: 4, month: 1, budget: 'comfort', interests: [] })
    expect(posh.cost.total).toBeGreaterThan(cheap.cost.total)
    expect(buildPlan({ destination: goa, days: 1, month: 1, budget: 'budget', interests: [] }).cost.stay).toBe(0)
  })

  it('clamps silly day counts', () => {
    expect(clampDays(0)).toBe(1)
    expect(clampDays(99)).toBe(MAX_DAYS)
    expect(clampDays(Number.NaN)).toBe(1)
    expect(clampDays(3.6)).toBe(4)
  })
})

describe('season', () => {
  it('warns about Goa monsoon and Leh winter, praises Goa in December', () => {
    expect(season(goa, 7).status).toBe('avoid')
    expect(season(leh, 1).status).toBe('avoid')
    expect(season(goa, 12).status).toBe('best')
  })
})

describe('rankPlaces', () => {
  it('keeps data order when nothing is chosen', () => {
    expect(rankPlaces(goa.places, [])).toEqual(goa.places)
  })
})

describe('monthRanges', () => {
  it('groups months, wrapping over the new year', async () => {
    const { monthRanges } = await import('../src/lib/planner')
    expect(monthRanges([3, 4, 5, 10])).toBe('Mar–May, Oct')
    expect(monthRanges([11, 12, 1, 2])).toBe('Nov–Feb')
    expect(monthRanges([6])).toBe('Jun')
  })
})
