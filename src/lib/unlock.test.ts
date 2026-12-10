import { describe, expect, it } from 'vitest'
import type { AdventConfig } from '../config'
import { catchUpAvailable, daysUntilChristmas, doorState, isDoorOpenable, latestEligibleDoor, todaysDoor } from './unlock'

const base: AdventConfig = {
  eventYear: 2026,
  timezone: 'Europe/London',
  unlockMode: 'standard',
  allowPreviousDoors: true,
  enableCatchUp: true,
  enableOpenCalendar: false,
}
const at = (iso: string) => new Date(iso)
const openable = (now: string, cfg: Partial<AdventConfig> = {}, caughtUp = false) =>
  Array.from({ length: 25 }, (_, i) => i + 1).filter((d) => isDoorOpenable(d, { now: at(now), cfg: { ...base, ...cfg }, caughtUp }))
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i)

describe('standard mode', () => {
  it('opens doors 1-10 on 10 December', () => {
    expect(openable('2026-12-10T12:00:00Z')).toEqual(range(1, 10))
  })
  it('locks everything before 1 December', () => {
    expect(openable('2026-11-30T23:59:59Z')).toEqual([])
    expect(latestEligibleDoor(at('2026-06-01T12:00:00Z'), base)).toBe(0)
  })
  it('unlocks door 1 exactly at midnight London time on 1 December', () => {
    expect(openable('2026-12-01T00:00:00Z')).toEqual([1])
  })
  it('keeps all doors available after 25 December, and in later years', () => {
    expect(openable('2026-12-26T09:00:00Z')).toEqual(range(1, 25))
    expect(openable('2026-12-31T23:59:59Z')).toEqual(range(1, 25))
    expect(openable('2027-02-01T09:00:00Z')).toEqual(range(1, 25))
  })
  it('locks everything in earlier years', () => {
    expect(openable('2025-12-20T09:00:00Z')).toEqual([])
  })
  it('handles each day 1-25', () => {
    for (let d = 1; d <= 25; d++) {
      const now = `2026-12-${String(d).padStart(2, '0')}T12:00:00Z`
      expect(openable(now)).toEqual(range(1, d))
    }
  })
  it('allowPreviousDoors=false only opens today', () => {
    expect(openable('2026-12-10T12:00:00Z', { allowPreviousDoors: false })).toEqual([10])
  })
})

describe('timezone', () => {
  it('uses the configured timezone, not UTC', () => {
    const now = '2026-11-30T12:00:00Z' // already 1 Dec 01:00 in Auckland
    expect(openable(now)).toEqual([])
    expect(openable(now, { timezone: 'Pacific/Auckland' })).toEqual([1])
  })
  it('London midnight boundary in winter equals UTC', () => {
    expect(todaysDoor(at('2026-12-09T23:59:59Z'), base)).toBe(9)
    expect(todaysDoor(at('2026-12-10T00:00:00Z'), base)).toBe(10)
  })
})

describe('manual catch-up mode', () => {
  const cfg = { unlockMode: 'manual' as const }
  it('only opens today until catch-up is used', () => {
    expect(openable('2026-12-10T12:00:00Z', cfg)).toEqual([10])
    expect(catchUpAvailable({ now: at('2026-12-10T12:00:00Z'), cfg: { ...base, ...cfg }, caughtUp: false })).toBe(true)
    expect(doorState(4, new Set(), { now: at('2026-12-10T12:00:00Z'), cfg: { ...base, ...cfg }, caughtUp: false })).toBe('catchup')
  })
  it('unlocks previous doors but not future doors after catch-up', () => {
    expect(openable('2026-12-10T12:00:00Z', cfg, true)).toEqual(range(1, 10))
    expect(catchUpAvailable({ now: at('2026-12-10T12:00:00Z'), cfg: { ...base, ...cfg }, caughtUp: true })).toBe(false)
  })
  it('hides catch-up on 1 December, when disabled, and in standard mode', () => {
    expect(catchUpAvailable({ now: at('2026-12-01T12:00:00Z'), cfg: { ...base, ...cfg }, caughtUp: false })).toBe(false)
    expect(catchUpAvailable({ now: at('2026-12-10T12:00:00Z'), cfg: { ...base, ...cfg, enableCatchUp: false }, caughtUp: false })).toBe(false)
    expect(catchUpAvailable({ now: at('2026-12-10T12:00:00Z'), cfg: base, caughtUp: false })).toBe(false)
  })
  it('after Christmas, catch-up gives access to everything', () => {
    expect(openable('2026-12-28T12:00:00Z', cfg)).toEqual([25])
    expect(openable('2026-12-28T12:00:00Z', cfg, true)).toEqual(range(1, 25))
  })
})

describe('open calendar mode', () => {
  it('opens everything, even before December, when explicitly enabled', () => {
    expect(openable('2026-06-01T12:00:00Z', { unlockMode: 'open', enableOpenCalendar: true })).toEqual(range(1, 25))
  })
  it('is ignored unless enableOpenCalendar is true', () => {
    expect(openable('2026-12-10T12:00:00Z', { unlockMode: 'open', enableOpenCalendar: false })).toEqual(range(1, 10))
    expect(openable('2026-11-01T12:00:00Z', { unlockMode: 'open', enableOpenCalendar: false })).toEqual([])
  })
})

describe('door states', () => {
  const input = { now: at('2026-12-10T12:00:00Z'), cfg: base, caughtUp: false }
  it('labels today, available, opened and locked doors', () => {
    const opened = new Set([3, 10])
    expect(doorState(10, opened, input)).toBe('opened')
    expect(doorState(10, new Set(), input)).toBe('today')
    expect(doorState(5, new Set(), input)).toBe('available')
    expect(doorState(3, opened, input)).toBe('opened')
    expect(doorState(11, opened, input)).toBe('locked')
  })
  it('rejects out of range doors', () => {
    expect(isDoorOpenable(0, input)).toBe(false)
    expect(isDoorOpenable(26, { ...input, now: at('2026-12-30T12:00:00Z') })).toBe(false)
  })
})

describe('countdown', () => {
  it('counts days to 25 December', () => {
    expect(daysUntilChristmas(at('2026-12-10T12:00:00Z'), base)).toBe(15)
    expect(daysUntilChristmas(at('2026-12-25T12:00:00Z'), base)).toBe(0)
    expect(daysUntilChristmas(at('2026-12-30T12:00:00Z'), base)).toBe(0)
  })
})
