import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import App from './App'
import { experiences } from './experiences/content'
import { ExperienceModal } from './experiences'
import { adventConfig, type AdventConfig } from './config'

const cfg = (o: Partial<AdventConfig> = {}): AdventConfig => ({ ...adventConfig, ...o })

describe('content', () => {
  it('defines 25 unique days with sources', () => {
    expect(experiences.map((e) => e.day)).toEqual(Array.from({ length: 25 }, (_, i) => i + 1))
    expect(new Set(experiences.map((e) => e.title)).size).toBe(25)
    for (const e of experiences) expect(e.sources.length).toBeGreaterThan(0)
  })
  it('quiz answers are valid indexes', () => {
    for (const e of experiences) {
      if (e.data.kind === 'quiz') for (const q of e.data.questions) expect(q.answer).toBeLessThan(q.options.length)
      if (e.data.kind === 'movies') for (const m of e.data.movies) expect(m.options).toContain(m.title)
    }
  })
})

describe('every experience renders accessibly', () => {
  for (const e of experiences) {
    it(`day ${e.day}: ${e.title}`, async () => {
      const { container } = render(<ExperienceModal exp={e} onClose={() => {}} />)
      expect(screen.getByRole('dialog', { name: new RegExp(e.title) })).toBeInTheDocument()
      const results = await axe(container, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } })
      expect(results.violations).toEqual([])
    })
  }
})

describe('calendar', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    localStorage.clear()
    window.history.replaceState({}, '', '/')
  })
  afterEach(() => vi.useRealTimers())

  it('shows unlocked and locked doors for 10 December', () => {
    vi.setSystemTime(new Date('2026-12-10T12:00:00Z'))
    render(<App config={cfg()} />)
    expect(screen.getByTestId('door-10')).toHaveAttribute('data-state', 'today')
    expect(screen.getByTestId('door-1')).toHaveAttribute('data-state', 'available')
    expect(screen.getByTestId('door-11')).toHaveAttribute('data-state', 'locked')
    expect(screen.queryByText(/Unlock Previous Doors/)).toBeNull()
  })

  it('opens a door, saves progress and allows reopening', async () => {
    vi.setSystemTime(new Date('2026-12-10T12:00:00Z'))
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<App config={cfg()} />)
    await user.click(screen.getByTestId('door-1'))
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument(), { timeout: 2000 })
    await waitFor(() => expect(JSON.parse(localStorage.getItem('kervmas:2026:progress')!).opened).toEqual([1]))
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull(), { timeout: 2000 })
    expect(screen.getByTestId('door-1')).toHaveAttribute('data-state', 'opened')
  })

  it('does not open future doors', async () => {
    vi.setSystemTime(new Date('2026-12-10T12:00:00Z'))
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<App config={cfg()} />)
    await user.click(screen.getByTestId('door-20'))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByText(/opens on 20 December/)).toBeInTheDocument()
  })

  it('manual mode: catch-up unlocks past doors only and persists', async () => {
    vi.setSystemTime(new Date('2026-12-10T12:00:00Z'))
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const { unmount } = render(<App config={cfg({ unlockMode: 'manual' })} />)
    expect(screen.getByTestId('door-3')).toHaveAttribute('data-state', 'catchup')
    expect(screen.getByTestId('door-10')).toHaveAttribute('data-state', 'today')
    await user.click(screen.getByRole('button', { name: /Unlock Previous Doors/ }))
    expect(screen.getByTestId('door-3')).toHaveAttribute('data-state', 'available')
    expect(screen.getByTestId('door-11')).toHaveAttribute('data-state', 'locked')
    expect(screen.queryByRole('button', { name: /Unlock Previous Doors/ })).toBeNull()
    unmount()
    render(<App config={cfg({ unlockMode: 'manual' })} />)
    expect(screen.getByTestId('door-3')).toHaveAttribute('data-state', 'available')
  })

  it('open calendar mode opens every door', () => {
    vi.setSystemTime(new Date('2026-11-01T12:00:00Z'))
    render(<App config={cfg({ unlockMode: 'open', enableOpenCalendar: true })} />)
    for (const d of [1, 13, 25]) expect(screen.getByTestId(`door-${d}`)).toHaveAttribute('data-state', 'available')
  })

  it('before December everything is locked', () => {
    vi.setSystemTime(new Date('2026-11-20T12:00:00Z'))
    render(<App config={cfg()} />)
    expect(within(screen.getByLabelText('Advent calendar doors')).getAllByRole('button').every((b) => b.getAttribute('data-state') === 'locked')).toBe(true)
  })
})

