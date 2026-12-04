import { Link } from 'react-router-dom'
import TripForm from '../components/TripForm'
import { choiceQuery, useTripChoice } from '../lib/tripChoice'
import { findDestination } from '../data/destinations'
import { buildPlan, formatINR, MONTHS } from '../lib/planner'

export default function Planner() {
  const [choice, update] = useTripChoice()
  const destination = findDestination(choice.destinationId)!
  const plan = buildPlan({ ...choice, destination })
  const share = () => navigator.clipboard?.writeText(window.location.href)

  return (
    <>
      <h1>Trip planner</h1>
      <TripForm choice={choice} onChange={update} />

      <section className="card">
        <div className="row between">
          <div>
            <h2>{destination.name} · {plan.days.length} {plan.days.length === 1 ? 'day' : 'days'} in {MONTHS[choice.month - 1]}</h2>
            <p className="muted">{destination.blurb}</p>
          </div>
          <div className="row">
            <button className="btn ghost" onClick={share}>Copy link</button>
            <button className="btn ghost" onClick={() => window.print()}>Print</button>
          </div>
        </div>
        <p className={`season ${plan.season.status}`} role="status">
          {plan.season.status === 'best' ? '✅ ' : plan.season.status === 'avoid' ? '⚠️ ' : 'ℹ️ '}
          {plan.season.message}
        </p>
        <p><strong>Getting there:</strong> {destination.reach}</p>
      </section>

      <section className="days">
        {plan.days.map((day) => (
          <article key={day.day} className="card day">
            <h3>Day {day.day} <span className="muted">· {day.title}</span></h3>
            <ul>
              {day.items.map((item, i) => (
                <li key={i}>
                  <strong>{item.name}</strong>
                  {item.cost > 0 && <span className="tag">~{formatINR(item.cost)}</span>}
                  <div className="muted">{item.note}</div>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <section className="cards two">
        <div className="card">
          <h3>Estimated cost per person</h3>
          <table className="costs">
            <tbody>
              <tr><td>Stay ({Math.max(0, plan.days.length - 1)} nights)</td><td>{formatINR(plan.cost.stay)}</td></tr>
              <tr><td>Food</td><td>{formatINR(plan.cost.food)}</td></tr>
              <tr><td>Local travel</td><td>{formatINR(plan.cost.localTravel)}</td></tr>
              <tr><td>Tickets & activities</td><td>{formatINR(plan.cost.activities)}</td></tr>
              <tr className="total"><td>Total</td><td>{formatINR(plan.cost.total)}</td></tr>
            </tbody>
          </table>
          <p className="muted small">Excludes travel to and from {destination.name}.</p>
        </div>
        <div className="card">
          <h3>Must eat</h3>
          <ul>{destination.eat.map((e) => <li key={e}>{e}</li>)}</ul>
          <h3>Tips</h3>
          <ul>{destination.tips.map((t) => <li key={t}>{t}</li>)}</ul>
          <Link className="btn" to={`/pack?${choiceQuery(choice)}`}>Make my packing list →</Link>
        </div>
      </section>
    </>
  )
}
