-- BackPackers: travel buddy finder.
-- Run this once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.
-- It is safe to run again: it drops and recreates the policies.

-- Trips anyone can browse.
create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  owner_name text not null check (char_length(owner_name) between 1 and 60),
  destination text not null check (char_length(destination) between 2 and 80),
  start_date date not null,
  end_date date not null,
  spots int not null check (spots between 1 and 20),
  budget text not null check (budget in ('budget', 'moderate', 'comfort')),
  description text not null check (char_length(description) between 10 and 1000),
  created_at timestamptz not null default now(),
  check (end_date >= start_date)
);

-- The trip owner's contact. Only the owner and people they accepted can read it.
create table if not exists public.trip_contacts (
  trip_id uuid primary key references public.trips (id) on delete cascade,
  contact text not null check (char_length(contact) between 3 and 120)
);

-- Requests to join a trip.
create table if not exists public.join_requests (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  requester_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  requester_name text not null check (char_length(requester_name) between 1 and 60),
  message text not null check (char_length(message) between 1 and 500),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  unique (trip_id, requester_id)
);

create index if not exists trips_start_date_idx on public.trips (start_date);
create index if not exists join_requests_trip_idx on public.join_requests (trip_id);

alter table public.trips enable row level security;
alter table public.trip_contacts enable row level security;
alter table public.join_requests enable row level security;

-- trips --------------------------------------------------------------------------
drop policy if exists "trips are public" on public.trips;
create policy "trips are public" on public.trips
  for select to anon, authenticated using (true);

drop policy if exists "post your own trip" on public.trips;
create policy "post your own trip" on public.trips
  for insert to authenticated with check (owner_id = auth.uid());

drop policy if exists "edit your own trip" on public.trips;
create policy "edit your own trip" on public.trips
  for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists "delete your own trip" on public.trips;
create policy "delete your own trip" on public.trips
  for delete to authenticated using (owner_id = auth.uid());

-- trip_contacts ------------------------------------------------------------------
drop policy if exists "owner and accepted members see the contact" on public.trip_contacts;
create policy "owner and accepted members see the contact" on public.trip_contacts
  for select to authenticated using (
    exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid())
    or exists (
      select 1 from public.join_requests r
      where r.trip_id = trip_contacts.trip_id and r.requester_id = auth.uid() and r.status = 'accepted'
    )
  );

drop policy if exists "owner adds the contact" on public.trip_contacts;
create policy "owner adds the contact" on public.trip_contacts
  for insert to authenticated with check (
    exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid())
  );

drop policy if exists "owner edits the contact" on public.trip_contacts;
create policy "owner edits the contact" on public.trip_contacts
  for update to authenticated using (
    exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid())
  );

-- join_requests ------------------------------------------------------------------
drop policy if exists "requester and trip owner see requests" on public.join_requests;
create policy "requester and trip owner see requests" on public.join_requests
  for select to authenticated using (
    requester_id = auth.uid()
    or exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid())
  );

drop policy if exists "ask to join someone else's trip" on public.join_requests;
create policy "ask to join someone else's trip" on public.join_requests
  for insert to authenticated with check (
    requester_id = auth.uid()
    and status = 'pending'
    and not exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid())
  );

drop policy if exists "trip owner accepts or declines" on public.join_requests;
create policy "trip owner accepts or declines" on public.join_requests
  for update to authenticated
  using (exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid()))
  with check (exists (select 1 from public.trips t where t.id = trip_id and t.owner_id = auth.uid()));

drop policy if exists "requester withdraws" on public.join_requests;
create policy "requester withdraws" on public.join_requests
  for delete to authenticated using (requester_id = auth.uid());

-- The owner may only change a request's status, never its text or who sent it.
revoke update on public.join_requests from anon, authenticated;
grant update (status) on public.join_requests to authenticated;

-- How many people a trip has accepted, for everyone to see (no names or messages).
create or replace function public.trip_joined_counts()
returns table (trip_id uuid, joined bigint)
language sql stable security definer set search_path = public as $$
  select r.trip_id, count(*) from public.join_requests r where r.status = 'accepted' group by r.trip_id
$$;
grant execute on function public.trip_joined_counts() to anon, authenticated;
