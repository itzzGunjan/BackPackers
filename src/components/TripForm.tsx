import { DESTINATIONS, type Interest } from '../data/destinations'
import { clampDays, MAX_DAYS, MIN_DAYS, MONTHS } from '../lib/planner'
import { BUDGETS, INTERESTS, type TripChoice } from '../lib/tripChoice'

export default function TripForm({ choice, onChange, showBudget = true }: {
  choice: TripChoice
  onChange: (c: Partial<TripChoice>) => void
  showBudget?: boolean
}) {
  const toggle = (id: Interest) =>
    onChange({ interests: choice.interests.includes(id) ? choice.interests.filter((x) => x !== id) : [...choice.interests, id] })

  return (
    <form className="card form" onSubmit={(e) => e.preventDefault()}>
      <div className="grid">
        <label>
          Destination
          <select value={choice.destinationId} onChange={(e) => onChange({ destinationId: e.target.value })}>
            {DESTINATIONS.map((d) => (
              <option key={d.id} value={d.id}>{d.name}, {d.state}</option>
            ))}
          </select>
        </label>
        <label>
          Days
          <input type="number" min={MIN_DAYS} max={MAX_DAYS} value={choice.days}
            onChange={(e) => onChange({ days: clampDays(Number(e.target.value)) })} />
        </label>
        <label>
          Month
          <select value={choice.month} onChange={(e) => onChange({ month: Number(e.target.value) })}>
            {MONTHS.map((name, i) => <option key={name} value={i + 1}>{name}</option>)}
          </select>
        </label>
        {showBudget && (
          <label>
            Budget
            <select value={choice.budget} onChange={(e) => onChange({ budget: e.target.value as TripChoice['budget'] })}>
              {BUDGETS.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
            </select>
          </label>
        )}
      </div>
      <fieldset>
        <legend>What do you enjoy? <span className="muted">(optional)</span></legend>
        <div className="chips">
          {INTERESTS.map((i) => (
            <button type="button" key={i.id} aria-pressed={choice.interests.includes(i.id)}
              className={'chip' + (choice.interests.includes(i.id) ? ' on' : '')} onClick={() => toggle(i.id)}>
              {i.label}
            </button>
          ))}
        </div>
      </fieldset>
    </form>
  )
}
