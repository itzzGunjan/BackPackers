// A packing list that follows the weather, the place and what you plan to do.
import type { Climate, Destination, Interest } from '../data/destinations'

export type Category = 'Documents & money' | 'Clothes' | 'Weather' | 'Activities' | 'Health & toiletries' | 'Gadgets'

export const CATEGORIES: Category[] = [
  'Documents & money', 'Clothes', 'Weather', 'Activities', 'Health & toiletries', 'Gadgets',
]

export interface PackItem {
  id: string
  label: string
  category: Category
}

export interface PackInput {
  destination: Destination
  month: number // 1-12
  days: number
  interests: Interest[]
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export function buildPackingList(input: PackInput): PackItem[] {
  const { destination: d, interests } = input
  const days = Math.max(1, Math.round(input.days))
  const climate: Climate = d.climate[Math.min(12, Math.max(1, input.month)) - 1]
  const tops = Math.min(days, 6)
  const items: [Category, string][] = []
  const add = (category: Category, ...labels: string[]) => labels.forEach((l) => items.push([category, l]))

  add('Documents & money', 'ID proof (Aadhaar / passport) + photocopy', 'Tickets and hotel bookings (offline copy)',
    'Some cash + UPI / debit card', 'Emergency contact written on paper')
  add('Clothes', `T-shirts × ${tops}`, `Underwear × ${Math.min(days + 1, 7)}`, `Socks × ${Math.min(days, 5)} pairs`,
    'Comfortable trousers / jeans × 2', 'Sleepwear', 'Comfortable walking shoes')
  add('Health & toiletries', 'Toothbrush & toothpaste', 'Personal medicines', 'Basic first-aid (band-aids, painkiller, antiseptic)',
    'Hand sanitizer', 'Quick-dry towel')
  add('Gadgets', 'Phone + charger', 'Power bank', 'Earphones')

  if (climate === 'cold') {
    add('Weather', 'Thermal inner wear', 'Warm jacket (fleece / down)', 'Woolen cap', 'Gloves', 'Woolen socks', 'Moisturiser & lip balm')
  }
  if (climate === 'monsoon') {
    add('Weather', 'Rain jacket or poncho', 'Waterproof bag cover', 'Floaters / sandals with grip', 'Zip-lock bags for phone & documents', 'Quick-dry clothes')
  }
  if (climate === 'hot') {
    add('Weather', 'Light cotton clothes', 'Cap or hat', 'Sunscreen SPF 50', 'ORS sachets', 'Reusable water bottle')
  }
  if (climate === 'mild') {
    add('Weather', 'Light jacket or hoodie for evenings', 'Sunscreen')
  }
  if (d.highAltitude) {
    add('Weather', 'Warm jacket (fleece / down)', 'Woolen cap', 'UV-protection sunglasses', 'Extra power bank (cold drains batteries)')
    add('Health & toiletries', 'Altitude sickness medicine (ask a doctor first)')
  }
  if (d.kind === 'beach') {
    add('Activities', 'Swimwear', 'Flip-flops', 'Dry bag for the beach')
  }
  if (d.kind === 'mountains' || d.kind === 'hills' || interests.includes('adventure')) {
    add('Activities', 'Trekking shoes', 'Daypack (20-30 L)', 'Headlamp or torch')
  }
  if (interests.includes('culture')) {
    add('Clothes', 'Clothes covering shoulders and knees (temples)', 'Scarf or stole')
  }
  if (interests.includes('nightlife')) add('Clothes', 'One smart outfit for evenings')
  if (interests.includes('relax')) add('Activities', 'A book or e-reader')
  if (interests.includes('food')) add('Health & toiletries', 'Digestive tablets / antacid')

  const seen = new Set<string>()
  return items
    .map(([category, label]) => ({ id: slug(label), label, category }))
    .filter((i) => !seen.has(i.id) && seen.add(i.id))
}

// -- saved progress (in this browser) ----------------------------------------------

export interface SavedList {
  checked: string[]
  custom: PackItem[]
}

const KEY = (listId: string) => `backpackers.packing.${listId}`

export function loadList(listId: string): SavedList {
  try {
    const raw = localStorage.getItem(KEY(listId))
    if (!raw) return { checked: [], custom: [] }
    const data = JSON.parse(raw) as Partial<SavedList>
    return {
      checked: Array.isArray(data.checked) ? data.checked.filter((x) => typeof x === 'string') : [],
      custom: Array.isArray(data.custom) ? data.custom.filter((x) => x && typeof x.label === 'string') : [],
    }
  } catch {
    return { checked: [], custom: [] }
  }
}

export function saveList(listId: string, list: SavedList): void {
  try {
    localStorage.setItem(KEY(listId), JSON.stringify(list))
  } catch {
    // storage full or blocked: the list still works for this visit
  }
}

export function customItem(label: string, category: Category): PackItem {
  return { id: `custom-${slug(label)}-${Date.now().toString(36)}`, label: label.trim(), category }
}
