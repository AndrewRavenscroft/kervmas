import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Music } from './Reveal'

const tracks = [
  { title: 'Silent Night', year: '1818', colour: '#fff', text: 'A music fact.', melody: 'silentNight' as const },
  { title: 'Jingle Bells', year: '1857', colour: '#fff', text: 'Another music fact.', melody: 'jingleBells' as const },
  { title: 'Another record', year: '1942', colour: '#fff', text: 'A third music fact.' },
]

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('record player', () => {
  it('starts music from the needle, stops it, and releases audio on unmount', async () => {
    const close = vi.fn().mockResolvedValue(undefined)
    const start = vi.fn()
    const gain = { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }
    const context = {
      currentTime: 0,
      destination: {},
      resume: vi.fn().mockResolvedValue(undefined),
      close,
      createOscillator: () => ({ type: '', frequency: { setValueAtTime: vi.fn() }, connect: vi.fn(), start, stop: vi.fn() }),
      createGain: () => ({ gain, connect: vi.fn() }),
    }
    vi.stubGlobal('AudioContext', vi.fn(function () { return context }))
    const user = userEvent.setup()
    const { unmount } = render(<Music tracks={tracks} />)

    await user.click(screen.getByRole('button', { name: 'Place the needle and play music' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Lift the needle and stop music' })).toBePressed())
    expect(start).toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Stop music' }))
    expect(close).toHaveBeenCalledOnce()

    await user.click(screen.getByRole('button', { name: 'Play music' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Stop music' })).toBeInTheDocument())
    unmount()
    expect(close).toHaveBeenCalledTimes(2)
  })

  it('explains when audio is unavailable', async () => {
    vi.stubGlobal('AudioContext', undefined)
    render(<Music tracks={tracks} />)
    await userEvent.click(screen.getByRole('button', { name: 'Play music' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Audio is not supported')
    expect(screen.getByRole('button', { name: 'Play music' })).not.toBePressed()
  })

  it('switches melodies while playing and stops for a record without audio', async () => {
    const close = vi.fn().mockResolvedValue(undefined)
    const frequencies: number[] = []
    const gain = { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }
    vi.stubGlobal('AudioContext', vi.fn(function () {
      return {
        currentTime: 0,
        destination: {},
        resume: vi.fn().mockResolvedValue(undefined),
        close,
        createOscillator: () => ({
          type: '',
          frequency: { setValueAtTime: (value: number) => frequencies.push(value) },
          connect: vi.fn(), start: vi.fn(), stop: vi.fn(),
        }),
        createGain: () => ({ gain, connect: vi.fn() }),
      }
    }))
    const user = userEvent.setup()
    render(<Music tracks={tracks} />)

    await user.click(screen.getByRole('button', { name: 'Play music' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Stop music' })).toBeInTheDocument())
    expect(frequencies[1]).toBeCloseTo(440)
    frequencies.length = 0

    await user.click(screen.getByRole('button', { name: /Jingle Bells/ }))
    await waitFor(() => expect(frequencies.length).toBeGreaterThan(1))
    expect(frequencies[1]).toBeCloseTo(659.25, 1)
    expect(close).toHaveBeenCalledOnce()

    await user.click(screen.getByRole('button', { name: /Another record/ }))
    expect(close).toHaveBeenCalledTimes(2)
    expect(screen.getByRole('button', { name: 'Play music' })).toBeDisabled()
    expect(screen.getByText(/No instrumental is available/)).toBeInTheDocument()
  })
})
