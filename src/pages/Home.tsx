import { Link } from 'react-router-dom'
import { DESTINATIONS } from '../data/destinations'

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>Plan light. Travel far.</h1>
        <p>A day-by-day trip plan, a packing list that knows the weather, and people to travel with.</p>
        <div className="row">
          <Link to="/plan" className="btn">Plan a trip</Link>
          <Link to="/buddies" className="btn ghost">Find travel buddies</Link>
        </div>
      </section>
      <section className="cards three">
        <Link to="/plan" className="card feature">
          <h3>🗺️ Trip planner</h3>
          <p>Pick a place, days, month and budget. Get an itinerary, cost estimate and season check.</p>
        </Link>
        <Link to="/pack" className="card feature">
          <h3>✅ Packing list</h3>
          <p>A checklist for the weather and your activities. Tick items off; it remembers your progress.</p>
        </Link>
        <Link to="/buddies" className="card feature">
          <h3>🤝 Travel buddies</h3>
          <p>Post your trip or ask to join one. Contacts are shared only after the owner accepts.</p>
        </Link>
      </section>
      <section>
        <h2>{DESTINATIONS.length} backpacker favourites</h2>
        <div className="chips">
          {DESTINATIONS.map((d) => (
            <Link key={d.id} className="chip" to={`/plan?d=${d.id}`}>{d.name}</Link>
          ))}
        </div>
      </section>
    </>
  )
}
