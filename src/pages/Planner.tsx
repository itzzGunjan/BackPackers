import { useState } from 'react'
import { Link } from 'react-router-dom'
import Scene from '../components/Scene'
import TripForm from '../components/TripForm'
import { findDestination } from '../data/destinations'
import { buildPlan, formatINR, MONTHS, monthRanges } from '../lib/planner'
import { choiceQuery, useTripChoice } from '../lib/tripChoice'

const STAMP = { best: 'Best season', ok: 'Off-peak', avoid: 'Heads up' } as const

export default function Planner() {
  const [choice, update] = useTripChoice()
  const [copied, setCopied] = useState(false)
  const destination = findDestination(choice.destinationId)!
  const plan = buildPlan({ ...choice, destination })
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy this link', window.location.href)
    }
  }

  return (
    <>
      <section className="banner bleed">
        <Scene kind={destination.kind} className="banner-art" align="xMaxYMax" />
        <div className="banner-inner">
          <p className="eyebrow">{destination.state} · best {monthRanges(destination.bestMonths)}</p>
          <h1 className="display">{destination.name}</h1>
          <p className="lede">{destination.blurb}</p>
        </div>
      </section>

      <div className="lift">
        <TripForm choice={choice} onChange={update} />
      </div>

      <section className="summary">
        <div>
          <h2 className="display">{destination.name} · {plan.days.length} {plan.days.length === 1 ? 'day' : 'days'} in {MONTHS[choice.month - 1]}</h2>
          <p className="muted"><strong>Getting there:</strong> {destination.reach}</p>
        </div>
        <div className="row">
          <button className="btn ghost" onClick={share}>{copied ? '✓ Link copied' : '🔗 Copy link'}</button>
          <button className="btn ghost" onClick={() => window.print()}>🖨 Print</button>
        </div>
      </section>

      <p className={`season ${plan.season.status}`} role="status">
        <span className="stamp">{STAMP[plan.season.status]}</span>
        {plan.season.message}
      </p>

      <div className="plan-layout">
        <ol className="timeline">
          {plan.days.map((day) => (
            <li key={day.day} className="tl-day">
              <div className="tl-dot">{day.day}</div>
              <div className="tl-card">
                <h3>Day {day.day} <span className="muted">· {day.title}</span></h3>
                <ul>
                  {day.items.map((item, i) => (
                    <li key={i} className={item.length === 2 ? 'full' : ''}>
                      <div className="row between">
                        <strong>{item.name}</strong>
                        <span className="tag">{item.cost > 0 ? `~${formatINR(item.cost)}` : 'Free'}</span>
                      </div>
                      <p className="muted">{item.note}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>

        <aside className="side">
          <div className="ticket">
            <div className="ticket-top">
              <p className="eyebrow dark">Estimated cost · per person</p>
              <p className="big">{formatINR(plan.cost.total)}</p>
            </div>
            <table className="costs">
              <tbody>
                <tr><td>🛏 Stay ({Math.max(0, plan.days.length - 1)} nights)</td><td>{formatINR(plan.cost.stay)}</td></tr>
                <tr><td>🍛 Food</td><td>{formatINR(plan.cost.food)}</td></tr>
                <tr><td>🛺 Local travel</td><td>{formatINR(plan.cost.localTravel)}</td></tr>
                <tr><td>🎟 Tickets & activities</td><td>{formatINR(plan.cost.activities)}</td></tr>
              </tbody>
            </table>
            <p className="muted small">Excludes travel to and from {destination.name}.</p>
          </div>

          <div className="card">
            <h3>😋 Must eat</h3>
            <div className="chips">{destination.eat.map((e) => <span key={e} className="chip static">{e}</span>)}</div>
            <h3 className="mt">💡 Local tips</h3>
            <ul className="tips">{destination.tips.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>

          <Link className="btn sun block" to={`/pack?${choiceQuery(choice)}`}>🎒 Make my packing list →</Link>
        </aside>
      </div>
    </>
  )
}
