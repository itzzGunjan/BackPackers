import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import App from '../src/App'

const at = (path: string) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)

describe('app', () => {
  it('shows the home page', () => {
    at('/')
    expect(screen.getByRole('heading', { name: /plan light/i })).toBeInTheDocument()
  })

  it('plans a trip and changes with the inputs', () => {
    at('/plan?d=goa&days=3&m=12&b=budget')
    expect(screen.getByRole('heading', { name: /Goa · 3 days in December/ })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { name: /^Day \d/ })).toHaveLength(3)
    fireEvent.change(screen.getByLabelText('Days'), { target: { value: '5' } })
    expect(screen.getAllByRole('heading', { name: /^Day \d/ })).toHaveLength(5)
    fireEvent.change(screen.getByLabelText('Month'), { target: { value: '7' } })
    expect(screen.getByRole('status')).toHaveTextContent(/monsoon/i)
  })

  it('ticks packing items and remembers them', () => {
    const { unmount } = at('/pack?d=goa&days=3&m=1')
    const box = screen.getByLabelText('Swimwear')
    fireEvent.click(box)
    expect(box).toBeChecked()
    unmount()
    at('/pack?d=goa&days=3&m=1')
    expect(screen.getByLabelText('Swimwear')).toBeChecked()
  })

  it('adds a custom packing item', () => {
    at('/pack?d=goa&days=3&m=1')
    fireEvent.change(screen.getByPlaceholderText('Add your own item'), { target: { value: 'Drone' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))
    const clothes = screen.getByRole('heading', { name: /Clothes/ }).parentElement!
    expect(within(clothes).getByLabelText('Drone')).toBeInTheDocument()
  })

  it('explains when buddies is not set up', () => {
    at('/buddies')
    expect(screen.getByText(/not switched on yet/i)).toBeInTheDocument()
  })

  it('shows a 404 page', () => {
    at('/nowhere')
    expect(screen.getByText(/page not found/i)).toBeInTheDocument()
  })
})
