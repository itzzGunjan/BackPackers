import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import Scene from '../components/Scene'
import SetupNotice from '../components/SetupNotice'
import { useAuth } from '../lib/authContext'
import { supabase } from '../lib/supabase'

export default function Login() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const back = (useLocation().state as { from?: string } | null)?.from ?? '/buddies'
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  if (!supabase) return <SetupNotice />
  if (session) return <Navigate to={back} replace />

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setInfo('')
    if (mode === 'up' && !name.trim()) return setError('Enter your name.')
    if (password.length < 6) return setError('Password must be at least 6 characters.')
    setBusy(true)
    try {
      if (mode === 'in') {
        const { error } = await supabase!.auth.signInWithPassword({ email: email.trim(), password })
        if (error) throw error
        navigate(back, { replace: true })
      } else {
        const { data, error } = await supabase!.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { name: name.trim() }, emailRedirectTo: window.location.origin + '/login' },
        })
        if (error) throw error
        if (data.session) navigate(back, { replace: true })
        else setInfo('Account created. Check your email and click the link to confirm, then sign in.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="card auth">
      <div className="auth-art">
        <Scene kind="mountains" />
        <div>
          <p className="eyebrow">BackPackers</p>
          <h2 className="display">Every trail is better with company.</h2>
        </div>
      </div>
      <div className="auth-form">
      <h1 className="display">{mode === 'in' ? 'Welcome back' : 'Create your account'}</h1>
      <p className="muted">Needed only for travel buddies. Planner and packing list work without an account.</p>
      <form className="form stack" onSubmit={submit}>
        {mode === 'up' && (
          <label>Your name<input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
        )}
        <label>Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
        <label>Password<input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)}
          autoComplete={mode === 'in' ? 'current-password' : 'new-password'} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        {info && <p className="season best" role="status">{info}</p>}
        <button className="btn sun" disabled={busy}>{busy ? 'Please wait…' : mode === 'in' ? 'Sign in' : 'Create account'}</button>
      </form>
      <button className="link" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setError(''); setInfo('') }}>
        {mode === 'in' ? 'New here? Create an account' : 'Already have an account? Sign in'}
      </button>
      </div>
    </section>
  )
}
