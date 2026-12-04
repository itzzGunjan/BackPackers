// Talks to Supabase for the travel buddy finder. Security lives in the database
// (row level security in supabase/schema.sql), not here.
import { supabase } from './supabase'
import type { Budget } from './planner'

export interface Trip {
  id: string
  owner_id: string
  owner_name: string
  destination: string
  start_date: string
  end_date: string
  spots: number
  budget: Budget
  description: string
  created_at: string
  joined?: number
}

export interface JoinRequest {
  id: string
  trip_id: string
  requester_id: string
  requester_name: string
  message: string
  status: 'pending' | 'accepted' | 'declined'
  created_at: string
}

export interface NewTrip {
  destination: string
  start_date: string
  end_date: string
  spots: number
  budget: Budget
  description: string
}

const TRIP_COLUMNS = 'id, owner_id, owner_name, destination, start_date, end_date, spots, budget, description, created_at'

function db() {
  if (!supabase) throw new Error('The buddy finder is not set up on this site yet.')
  return supabase
}

function fail(error: { message: string } | null): void {
  if (error) throw new Error(error.message)
}

/** Today's date in the traveller's own timezone, as YYYY-MM-DD. */
export const today = () => new Date().toLocaleDateString('en-CA')

export async function listTrips(): Promise<Trip[]> {
  const { data, error } = await db()
    .from('trips').select(TRIP_COLUMNS).gte('end_date', today()).order('start_date')
  fail(error)
  const trips = (data ?? []) as Trip[]
  const counts = await db().rpc('trip_joined_counts')
  const joined = new Map<string, number>(
    ((counts.data ?? []) as { trip_id: string; joined: number }[]).map((c) => [c.trip_id, Number(c.joined)]),
  )
  return trips.map((t) => ({ ...t, joined: joined.get(t.id) ?? 0 }))
}

export async function getTrip(id: string): Promise<Trip | null> {
  const { data, error } = await db().from('trips').select(TRIP_COLUMNS).eq('id', id).maybeSingle()
  fail(error)
  return (data as Trip | null) ?? null
}

export async function createTrip(trip: NewTrip, ownerName: string, contact: string): Promise<string> {
  const { data, error } = await db()
    .from('trips').insert({ ...trip, owner_name: ownerName }).select('id').single()
  fail(error)
  const id = (data as { id: string }).id
  const saved = await db().from('trip_contacts').insert({ trip_id: id, contact })
  if (saved.error) {
    await db().from('trips').delete().eq('id', id) // don't leave a trip nobody can be reached for
    throw new Error(saved.error.message)
  }
  return id
}

export async function deleteTrip(id: string): Promise<void> {
  fail((await db().from('trips').delete().eq('id', id)).error)
}

/** The owner's contact, or null if you are not the owner or an accepted member. */
export async function getContact(tripId: string): Promise<string | null> {
  const { data, error } = await db().from('trip_contacts').select('contact').eq('trip_id', tripId).maybeSingle()
  fail(error)
  return (data as { contact: string } | null)?.contact ?? null
}

export async function requestsFor(tripId: string): Promise<JoinRequest[]> {
  const { data, error } = await db()
    .from('join_requests').select('*').eq('trip_id', tripId).order('created_at')
  fail(error)
  return (data ?? []) as JoinRequest[]
}

export async function askToJoin(tripId: string, name: string, message: string): Promise<void> {
  const { error } = await db()
    .from('join_requests').insert({ trip_id: tripId, requester_name: name, message })
  if (error?.code === '23505') throw new Error('You have already asked to join this trip.')
  fail(error)
}

export async function setStatus(requestId: string, status: 'accepted' | 'declined'): Promise<void> {
  fail((await db().from('join_requests').update({ status }).eq('id', requestId)).error)
}

export async function withdraw(requestId: string): Promise<void> {
  fail((await db().from('join_requests').delete().eq('id', requestId)).error)
}

export function validateTrip(t: NewTrip, contact: string): string | null {
  if (t.destination.trim().length < 2) return 'Enter a destination.'
  if (!t.start_date || !t.end_date) return 'Pick the start and end dates.'
  if (t.start_date < today()) return 'The trip must start today or later.'
  if (t.end_date < t.start_date) return 'The end date must be after the start date.'
  if (!Number.isInteger(t.spots) || t.spots < 1 || t.spots > 20) return 'Spots must be between 1 and 20.'
  if (t.description.trim().length < 10) return 'Write at least a line about the trip (10+ characters).'
  if (contact.trim().length < 3) return 'Add a contact (Instagram, phone or email) for people you accept.'
  return null
}
