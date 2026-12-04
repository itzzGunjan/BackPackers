import { describe, expect, it } from 'vitest'
import { findDestination } from '../src/data/destinations'
import { buildPackingList, customItem, loadList, saveList } from '../src/lib/packing'

const labels = (id: string, month: number, interests: string[] = []) =>
  buildPackingList({ destination: findDestination(id)!, month, days: 5, interests: interests as never }).map((i) => i.label)

describe('packing list', () => {
  it('adds warm clothes in Manali winter and rain gear in Goa monsoon', () => {
    expect(labels('manali', 1)).toContain('Thermal inner wear')
    expect(labels('goa', 7)).toContain('Rain jacket or poncho')
    expect(labels('goa', 7)).not.toContain('Thermal inner wear')
  })

  it('adds swimwear at the beach and altitude items in Ladakh', () => {
    expect(labels('goa', 1)).toContain('Swimwear')
    expect(labels('leh', 7).some((l) => /altitude/i.test(l))).toBe(true)
    expect(labels('leh', 7)).toContain('Warm jacket (fleece / down)')
  })

  it('has unique ids', () => {
    const list = buildPackingList({ destination: findDestination('kasol')!, month: 5, days: 4, interests: ['adventure', 'culture', 'food', 'relax', 'nightlife'] })
    expect(new Set(list.map((i) => i.id)).size).toBe(list.length)
  })

  it('saves and loads ticks, and survives broken storage', () => {
    const item = customItem('  Camera  ', 'Gadgets')
    expect(item.label).toBe('Camera')
    saveList('goa-1', { checked: ['swimwear'], custom: [item] })
    expect(loadList('goa-1')).toEqual({ checked: ['swimwear'], custom: [item] })
    localStorage.setItem('backpackers.packing.bad', '{not json')
    expect(loadList('bad')).toEqual({ checked: [], custom: [] })
  })
})
