import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import SetupNotice from '../components/SetupNotice'
import { useAuth } from '../lib/authContext'
import { createTrip, today, validateTrip, type NewTrip as Draft } from '../lib/buddies'
import { supabase } from '../lib/supabase'

export default function NewTrip() {
  const { session, loading, name } = useAuth()
  const navigate = useNavigate()
  const [trip, setTrip] = useState<Draft>({
    destination: '', start_date: '', end_date: '', spots: 2, budget: 'budget', description: '',
  })
  const [contact, setContact] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!supabase) return <SetupNotice />
  if (loading) return <p className="muted">Loading…</p>
  if (!session) return <Navigate to="/login" state={{ from: '/buddies/new' }} replace />

  const set = (patch: Partial<Draft>) => setTrip((t) => ({ ...t, ...patch }))
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const problem = validateTrip(trip, contact)
    if (problem) return setError(problem)
    setBusy(true)
    setError('')
    try {
      const id = await createTrip({ ...trip, destination: trip.destination.trim(), description: trip.description.trim() }, name, contact.trim())
      navigate(`/buddies/${id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not post the trip.')
      setBusy(false)
    }
  }

  return (
    <section className="card narrow">
      <h1>Post your trip</h1>
      <form className="form stack" onSubmit={submit}>
        <label>Destination<input required maxLength={80} value={trip.destination} placeholder="e.g. Kasol & Kheerganga"
          onChange={(e) => set({ destination: e.target.value })} /></label>
        <div className="grid">
          <label>Start date<input type="date" required min={today()} value={trip.start_date}
            onChange={(e) => set({ start_date: e.target.value })} /></label>
          <label>End date<input type="date" required min={trip.start_date || today()} value={trip.end_date}
            onChange={(e) => set({ end_date: e.target.value })} /></label>
          <label>People you want<input type="number" min={1} max={20} required value={trip.spots}
            onChange={(e) => set({ spots: Number(e.target.value) })} /></label>
          <label>Budget<select value={trip.budget} onChange={(e) => set({ budget: e.target.value as Draft['budget'] })}>
            <option value="budget">Budget</option><option value="moderate">Moderate</option><option value="comfort">Comfort</option>
          </select></label>
        </div>
        <label>About the trip<textarea required minLength={10} maxLength={1000} rows={4} value={trip.description}
          placeholder="Plan, pace, who you are looking for…" onChange={(e) => set({ description: e.target.value })} /></label>
        <label>Your contact (shown only to people you accept)<input required maxLength={120} value={contact}
          placeholder="Instagram handle, phone or email" onChange={(e) => setContact(e.target.value)} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Posting…' : 'Post trip'}</button>
      </form>
    </section>
  )
}
