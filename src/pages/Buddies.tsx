import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Scene from '../components/Scene'
import SetupNotice from '../components/SetupNotice'
import { listTrips, type Trip } from '../lib/buddies'
import { formatDate } from '../lib/format'
import { supabase } from '../lib/supabase'

export default function Buddies() {
  const [trips, setTrips] = useState<Trip[] | null>(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!supabase) return
    listTrips().then(setTrips).catch((e: Error) => setError(e.message))
  }, [])

  if (!supabase) return <SetupNotice />

  const shown = (trips ?? []).filter((t) => t.destination.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <>
      <section className="banner bleed short">
        <Scene kind="hills" className="banner-art" align="xMaxYMax" />
        <div className="banner-inner">
          <p className="eyebrow">Travel buddies</p>
          <h1 className="display">Find your travel crew</h1>
          <p className="lede">Browse upcoming trips, or post yours and pick who comes along.</p>
        </div>
      </section>
      <div className="row between lift">
        <input className="search" placeholder="Search by destination…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <Link className="btn sun" to="/buddies/new">+ Post your trip</Link>
      </div>
      {error && <p className="error" role="alert">Could not load trips: {error}</p>}
      {!trips && !error && <p className="muted">Loading trips…</p>}
      {trips && shown.length === 0 && (
        <section className="card center empty">
          <div className="big-emoji">🏕️</div>
          <p>{trips.length ? 'No trips match your search.' : 'No upcoming trips yet. Be the first to post one!'}</p>
        </section>
      )}
      <section className="cards two">
        {shown.map((t) => {
          const left = Math.max(0, t.spots - (t.joined ?? 0))
          return (
            <Link key={t.id} to={`/buddies/${t.id}`} className="trip-card">
              <div className="trip-date">
                <strong>{Number(t.start_date.slice(8, 10))}</strong>
                <span>{formatDate(t.start_date).split(' ')[1]}</span>
              </div>
              <div className="trip-body">
                <h3>{t.destination}</h3>
                <p className="muted small">{formatDate(t.start_date)} – {formatDate(t.end_date)} · {t.budget}</p>
                <p className="clamp">{t.description}</p>
                <p className="small">
                  by <strong>{t.owner_name}</strong> · <span className={left ? 'tag' : 'tag full'}>{left ? `${left} of ${t.spots} spots left` : 'Full'}</span>
                </p>
              </div>
            </Link>
          )
        })}
      </section>
    </>
  )
}
