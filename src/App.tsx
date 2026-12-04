import { NavLink, Route, Routes } from 'react-router-dom'
import { useAuth } from './lib/authContext'
import { supabase } from './lib/supabase'
import Buddies from './pages/Buddies'
import Home from './pages/Home'
import Login from './pages/Login'
import NewTrip from './pages/NewTrip'
import NotFound from './pages/NotFound'
import Packing from './pages/Packing'
import Planner from './pages/Planner'
import TripDetail from './pages/TripDetail'

export default function App() {
  const { session, name } = useAuth()
  return (
    <div className="shell">
      <header className="topbar">
        <NavLink to="/" className="brand">🎒 BackPackers</NavLink>
        <nav>
          <NavLink to="/plan">Trip planner</NavLink>
          <NavLink to="/pack">Packing list</NavLink>
          <NavLink to="/buddies">Travel buddies</NavLink>
          {supabase && (session ? (
            <button className="link" onClick={() => supabase?.auth.signOut()} title="Sign out">
              {name} · Sign out
            </button>
          ) : (
            <NavLink to="/login">Sign in</NavLink>
          ))}
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/plan" element={<Planner />} />
          <Route path="/pack" element={<Packing />} />
          <Route path="/buddies" element={<Buddies />} />
          <Route path="/buddies/new" element={<NewTrip />} />
          <Route path="/buddies/:id" element={<TripDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="footer">
        <strong>🎒 BackPackers</strong> · Costs and timings are estimates for planning. Check locally before you go.
      </footer>
    </div>
  )
}
