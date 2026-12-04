import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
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
      <div className="row between">
        <h1>Travel buddies</h1>
        <Link className="btn" to="/buddies/new">+ Post your trip</Link>
      </div>
      <input className="search" placeholder="Search by destination…" value={query} onChange={(e) => setQuery(e.target.value)} />
      {error && <p className="error" role="alert">Could not load trips: {error}</p>}
      {!trips && !error && <p className="muted">Loading trips…</p>}
      {trips && shown.length === 0 && (
        <section className="card center">
          <p>{trips.length ? 'No trips match your search.' : 'No upcoming trips yet. Be the first to post one!'}</p>
        </section>
      )}
      <section className="cards two">
        {shown.map((t) => {
          const left = Math.max(0, t.spots - (t.joined ?? 0))
          return (
            <Link key={t.id} to={`/buddies/${t.id}`} className="card feature">
              <h3>{t.destination}</h3>
              <p className="muted">{formatDate(t.start_date)} – {formatDate(t.end_date)} · {t.budget}</p>
              <p className="clamp">{t.description}</p>
              <p className="small">
                by {t.owner_name} · <span className={left ? 'tag' : 'tag full'}>{left ? `${left} of ${t.spots} spots left` : 'Full'}</span>
              </p>
            </Link>
          )
        })}
      </section>
    </>
  )
}
