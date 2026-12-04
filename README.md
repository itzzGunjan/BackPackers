# 🎒 BackPackers

A web app for budget travellers:

- **Trip planner**: pick one of 16 backpacker destinations in India, the number of days, the month,
  your budget and interests. You get a day-by-day plan, a season check (monsoon, snow, heat),
  a cost estimate per person, food to try and local tips. No AI key or login needed.
- **Packing list**: a checklist that follows the weather, the place and your activities. Ticks
  and your own items are saved in the browser.
- **Travel buddies**: post a trip or ask to join one. The trip owner accepts or declines, and
  their contact is shown only to people they accepted.

Plans and packing lists live in the URL, so you can share them as a link.

Built with React 19, TypeScript, Vite, React Router and Supabase (Postgres + Auth with row level
security). Tested with Vitest and Testing Library.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run check      # type-check, lint and tests
```

The planner and packing list work straight away. Travel buddies needs Supabase (below);
without it, that page says it is not switched on.

## Switch on travel buddies (free Supabase project)

1. Create a project at [supabase.com](https://supabase.com) (free plan).
2. Open **SQL Editor → New query**, paste all of [`supabase/schema.sql`](supabase/schema.sql)
   and click **Run**.
3. In **Project Settings → API**, copy the **Project URL** and the **anon public** key.
4. Create a file `.env.local` in this folder:

   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```

   The anon key is meant to be public: the database rules in `schema.sql` decide what each
   user may read and change. Never put the `service_role` key in this app.
5. In **Authentication → URL Configuration**, set **Site URL** to your live site address
   (for example `https://backpackers.vercel.app`).

By default Supabase asks new users to confirm their email. The free plan sends only a few
emails per hour, so for a demo you can turn off **Authentication → Providers → Email →
Confirm email**.

## Publish on Vercel (free)

1. Push this repo to GitHub.
2. On [vercel.com](https://vercel.com) → **Add New → Project** → import the repo. Vercel detects
   Vite; keep the defaults.
3. Under **Environment Variables**, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Click **Deploy**. Every push to `main` deploys again.

`vercel.json` sends every path to `index.html`, so links like `/plan?d=goa` work on refresh.

## How it is built

| Path | What it does |
|---|---|
| `src/data/destinations.ts` | Places, monthly climate, best months, costs, food and tips |
| `src/lib/planner.ts` | Builds the itinerary: ranks places by your interests, fills two half-day slots a day, lighter arrival/departure days, rest day at high altitude, cost estimate |
| `src/lib/packing.ts` | Packing list rules and saving to `localStorage` |
| `src/lib/buddies.ts` | Supabase calls for trips and join requests |
| `supabase/schema.sql` | Tables and row level security: anyone can browse trips; only the owner edits or deletes a trip; only the owner and the requester see a request; only the owner can accept, and only the status can change; contacts are visible to the owner and accepted members only |

Costs are rough estimates for planning; check prices locally before you travel.
