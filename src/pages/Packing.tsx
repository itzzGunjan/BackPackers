import { useEffect, useMemo, useState } from 'react'
import TripForm from '../components/TripForm'
import { useTripChoice } from '../lib/tripChoice'
import { findDestination } from '../data/destinations'
import {
  buildPackingList, CATEGORIES, customItem, loadList, saveList, type Category, type SavedList,
} from '../lib/packing'

export default function Packing() {
  const [choice, update] = useTripChoice()
  const destination = findDestination(choice.destinationId)!
  const listId = `${choice.destinationId}-${choice.month}`
  const [saved, setSaved] = useState<SavedList>(() => loadList(listId))
  const [newLabel, setNewLabel] = useState('')
  const [newCategory, setNewCategory] = useState<Category>('Clothes')

  // switching trip loads that trip's saved ticks
  const [loadedId, setLoadedId] = useState(listId)
  if (loadedId !== listId) {
    setLoadedId(listId)
    setSaved(loadList(listId))
  }
  useEffect(() => saveList(loadedId, saved), [loadedId, saved])

  const items = useMemo(
    () => [...buildPackingList({ ...choice, destination }), ...saved.custom],
    [choice, destination, saved.custom],
  )
  const done = items.filter((i) => saved.checked.includes(i.id)).length

  const toggle = (id: string) =>
    setSaved((s) => ({ ...s, checked: s.checked.includes(id) ? s.checked.filter((x) => x !== id) : [...s.checked, id] }))
  const add = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newLabel.trim()) return
    setSaved((s) => ({ ...s, custom: [...s.custom, customItem(newLabel, newCategory)] }))
    setNewLabel('')
  }
  const remove = (id: string) =>
    setSaved((s) => ({ checked: s.checked.filter((x) => x !== id), custom: s.custom.filter((c) => c.id !== id) }))

  return (
    <>
      <h1>Packing list</h1>
      <TripForm choice={choice} onChange={update} showBudget={false} />

      <section className="card">
        <div className="row between">
          <h2>{destination.name} · {done}/{items.length} packed</h2>
          <div className="row">
            <button className="btn ghost" onClick={() => setSaved((s) => ({ ...s, checked: [] }))}>Untick all</button>
            <button className="btn ghost" onClick={() => window.print()}>Print</button>
          </div>
        </div>
        <progress max={items.length} value={done} aria-label="Packed" />
        <p className="muted small">Your ticks are saved in this browser.</p>
      </section>

      <section className="cards two">
        {CATEGORIES.map((cat) => {
          const list = items.filter((i) => i.category === cat)
          if (!list.length) return null
          return (
            <div key={cat} className="card">
              <h3>{cat}</h3>
              <ul className="checklist">
                {list.map((item) => (
                  <li key={item.id}>
                    <label className={saved.checked.includes(item.id) ? 'done' : ''}>
                      <input type="checkbox" checked={saved.checked.includes(item.id)} onChange={() => toggle(item.id)} />
                      {item.label}
                    </label>
                    {item.id.startsWith('custom-') && (
                      <button className="link small" onClick={() => remove(item.id)} aria-label={`Remove ${item.label}`}>✕</button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </section>

      <form className="card row" onSubmit={add}>
        <input placeholder="Add your own item" value={newLabel} maxLength={80} onChange={(e) => setNewLabel(e.target.value)} />
        <select value={newCategory} onChange={(e) => setNewCategory(e.target.value as Category)}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button className="btn" type="submit">Add</button>
      </form>
    </>
  )
}
