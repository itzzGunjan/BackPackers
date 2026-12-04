import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import SetupNotice from '../components/SetupNotice'
import { useAuth } from '../lib/authContext'
import {
  askToJoin, deleteTrip, getContact, getTrip, requestsFor, setStatus, withdraw, type JoinRequest, type Trip,
} from '../lib/buddies'
import { formatDate } from '../lib/format'
import { supabase } from '../lib/supabase'

export default function TripDetail() {
  const { id = '' } = useParams()
  const { session, name } = useAuth()
  const navigate = useNavigate()
  const userId = session?.user.id
  const [trip, setTrip] = useState<Trip | null | undefined>(undefined)
  const [requests, setRequests] = useState<JoinRequest[]>([])
  const [contact, setContact] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      const t = await getTrip(id)
      setTrip(t)
      if (t && userId) {
        setRequests(await requestsFor(id))
        setContact(await getContact(id))
      } else {
        setRequests([])
        setContact(null)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load the trip.')
      setTrip((t) => (t === undefined ? null : t))
    }
  }, [id, userId])

  useEffect(() => {
    if (supabase) load()
  }, [load])

  if (!supabase) return <SetupNotice />
  if (trip === undefined) return <p className="muted">Loading trip…</p>
  if (trip === null) {
    return (
      <section className="card center">
        <h1>Trip not found</h1>
        {error && <p className="error">{error}</p>}
        <Link className="btn" to="/buddies">Back to trips</Link>
      </section>
    )
  }

  const isOwner = userId === trip.owner_id
  const mine = requests.find((r) => r.requester_id === userId)
  const accepted = requests.filter((r) => r.status === 'accepted').length
  const left = Math.max(0, trip.spots - accepted)

  const act = async (fn: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try {
      await fn()
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Link to="/buddies" className="muted">← All trips</Link>
      <section className="card">
        <h1>{trip.destination}</h1>
        <p className="muted">
          {formatDate(trip.start_date)} – {formatDate(trip.end_date)} · {trip.budget} · posted by {trip.owner_name}
        </p>
        <p className="pre">{trip.description}</p>
        {isOwner && <p><span className="tag">{accepted} accepted · {trip.spots} wanted</span></p>}
        {contact && (
          <p className="season best">📞 Contact {trip.owner_name}: <strong>{contact}</strong></p>
        )}
        {error && <p className="error" role="alert">{error}</p>}
      </section>

      {!session && (
        <section className="card center">
          <p>Sign in to ask to join this trip.</p>
          <Link className="btn" to="/login" state={{ from: `/buddies/${trip.id}` }}>Sign in</Link>
        </section>
      )}

      {session && !isOwner && !mine && (
        <form className="card form stack" onSubmit={(e) => {
          e.preventDefault()
          if (!message.trim()) return setError('Write a short message to the trip owner.')
          act(async () => { await askToJoin(trip.id, name, message.trim()); setMessage('') })
        }}>
          <h2>Ask to join</h2>
          <textarea required maxLength={500} rows={3} value={message} onChange={(e) => setMessage(e.target.value)}
            placeholder="Introduce yourself: age, travel style, why this trip…" />
          <button className="btn" disabled={busy}>Send request</button>
        </form>
      )}

      {session && !isOwner && mine && (
        <section className="card">
          <h2>Your request</h2>
          <p>Status: <span className={`tag ${mine.status}`}>{mine.status}</span></p>
          {mine.status === 'pending' && <p className="muted">The owner will see your message. Their contact appears here once they accept.</p>}
          <button className="btn ghost" disabled={busy} onClick={() => act(() => withdraw(mine.id))}>Withdraw request</button>
        </section>
      )}

      {isOwner && (
        <section className="card">
          <h2>Join requests ({requests.length})</h2>
          {requests.length === 0 && <p className="muted">No requests yet. Share this page's link to find buddies.</p>}
          <ul className="requests">
            {requests.map((r) => (
              <li key={r.id}>
                <div>
                  <strong>{r.requester_name}</strong> <span className={`tag ${r.status}`}>{r.status}</span>
                  <p className="pre">{r.message}</p>
                </div>
                <div className="row">
                  {r.status !== 'accepted' && (
                    <button className="btn" disabled={busy || left === 0} onClick={() => act(() => setStatus(r.id, 'accepted'))}>Accept</button>
                  )}
                  {r.status !== 'declined' && (
                    <button className="btn ghost" disabled={busy} onClick={() => act(() => setStatus(r.id, 'declined'))}>Decline</button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <hr />
          <button className="btn danger" disabled={busy} onClick={() => {
            if (window.confirm('Delete this trip and all its requests?')) act(async () => { await deleteTrip(trip.id); navigate('/buddies') })
          }}>Delete trip</button>
        </section>
      )}
    </>
  )
}
