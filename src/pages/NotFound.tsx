import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="card center">
      <h1>Page not found</h1>
      <p>This trail goes nowhere.</p>
      <Link className="btn" to="/">Go home</Link>
    </section>
  )
}
