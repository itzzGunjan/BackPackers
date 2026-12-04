import { describe, expect, it } from 'vitest'
import { today, validateTrip, type NewTrip } from '../src/lib/buddies'
import { formatDate } from '../src/lib/format'

const future = (days: number) => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toLocaleDateString('en-CA')
}
const good: NewTrip = { destination: 'Kasol', start_date: future(5), end_date: future(9), spots: 3, budget: 'budget', description: 'Kheerganga trek, easy pace' }

describe('validateTrip', () => {
  it('accepts a good trip', () => expect(validateTrip(good, '@me')).toBeNull())
  it('rejects bad input', () => {
    expect(validateTrip({ ...good, destination: ' ' }, '@me')).toMatch(/destination/)
    expect(validateTrip({ ...good, start_date: future(-2) }, '@me')).toMatch(/today/)
    expect(validateTrip({ ...good, end_date: future(1) }, '@me')).toMatch(/after/)
    expect(validateTrip({ ...good, spots: 0 }, '@me')).toMatch(/Spots/)
    expect(validateTrip({ ...good, description: 'short' }, '@me')).toMatch(/10/)
    expect(validateTrip(good, ' ')).toMatch(/contact/)
  })
  it('today is a local YYYY-MM-DD date', () => expect(today()).toMatch(/^\d{4}-\d{2}-\d{2}$/))
})

describe('formatDate', () => {
  it('formats without shifting the day', () => expect(formatDate('2026-12-24')).toBe('24 Dec 2026'))
})
