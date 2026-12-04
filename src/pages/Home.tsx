import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Scene from '../components/Scene'
import { DESTINATIONS } from '../data/destinations'
import { formatINR, MONTHS, monthRanges, perDayFrom } from '../lib/planner'

const KINDS = ['all', 'mountains', 'hills', 'beach', 'desert', 'city'] as const

export default function Home() {
  const navigate = useNavigate()
  const [dest, setDest] = useState('kasol')
  const [days, setDays] = useState(4)
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [kind, setKind] = useState<(typeof KINDS)[number]>('all')
  const places = DESTINATIONS.reduce((n, d) => n + d.places.length, 0)
  const shown = DESTINATIONS.filter((d) => kind === 'all' || d.kind === kind)

  return (
    <>
      <section className="hero bleed">
        <Scene kind="mountains" className="hero-art" />
        <div className="hero-inner">
          <p className="eyebrow">Backpacking across India, sorted</p>
          <h1>Plan light.<br /><em>Travel far.</em></h1>
          <p className="lede">Day-by-day plans, a packing list that knows the weather, and people to share the road with. Free, no sign-up.</p>
          <form className="quick" onSubmit={(e) => {
            e.preventDefault()
            navigate(`/plan?d=${dest}&days=${days}&m=${month}&b=budget`)
          }}>
            <label>Where
              <select value={dest} onChange={(e) => setDest(e.target.value)}>
                {DESTINATIONS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </label>
            <label>Days
              <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
                {Array.from({ length: 14 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <label>When
              <select value={month} onChange={(e) => setMonth(Number(e.target.value))}>
                {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
              </select>
            </label>
            <button className="btn sun">Build my plan →</button>
          </form>
        </div>
      </section>

      <section className="stats">
        <div><strong>{DESTINATIONS.length}</strong><span>destinations</span></div>
        <div><strong>{places}+</strong><span>places to see</span></div>
        <div><strong>12</strong><span>months of season checks</span></div>
        <div><strong>₹0</strong><span>to use, forever</span></div>
      </section>

      <section>
        <div className="section-head">
          <div>
            <p className="eyebrow dark">Pick a trail</p>
            <h2 className="display">Where to next?</h2>
          </div>
          <div className="chips" role="group" aria-label="Filter by landscape">
            {KINDS.map((k) => (
              <button key={k} type="button" className={'chip' + (kind === k ? ' on' : '')} aria-pressed={kind === k}
                onClick={() => setKind(k)}>{k === 'all' ? 'All' : k[0].toUpperCase() + k.slice(1)}</button>
            ))}
          </div>
        </div>
        <div className="dest-grid">
          {shown.map((d) => (
            <Link key={d.id} to={`/plan?d=${d.id}&days=4&m=${d.bestMonths[0]}&b=budget`} className="dest">
              <Scene kind={d.kind} />
              <div className="dest-body">
                <span className="pill">{d.state}</span>
                <h3>{d.name}</h3>
                <p>{d.blurb}</p>
                <div className="dest-meta">
                  <span>🗓 {monthRanges(d.bestMonths)}</span>
                  <span>from {formatINR(perDayFrom(d))}/day</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="steps">
        <article>
          <span className="step-no">01</span>
          <h3>🗺️ Plan the days</h3>
          <p>Choose what you enjoy. We fill each day with the right places, lighter arrival days and a rest day at altitude.</p>
          <Link to="/plan">Open the planner →</Link>
        </article>
        <article>
          <span className="step-no">02</span>
          <h3>🎒 Pack smart</h3>
          <p>Thermals for Manali in January, a poncho for Goa in July. Tick things off; your list is remembered.</p>
          <Link to="/pack">Make a packing list →</Link>
        </article>
        <article>
          <span className="step-no">03</span>
          <h3>🤝 Find your crew</h3>
          <p>Post your trip or ask to join one. Contacts are shared only after the trip owner says yes.</p>
          <Link to="/buddies">Meet travel buddies →</Link>
        </article>
      </section>

      <section className="cta bleed">
        <Scene kind="beach" className="cta-art" />
        <div className="cta-inner">
          <h2 className="display">Going solo? You don't have to.</h2>
          <p>Post your route and dates, and meet people heading the same way.</p>
          <Link className="btn sun" to="/buddies">Find travel buddies</Link>
        </div>
      </section>
    </>
  )
}
