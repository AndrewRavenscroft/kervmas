import type { AdventConfig } from '../config'

export const TOTAL_DOORS = 25

export interface LondonDate {
  year: number
  month: number
  day: number
}

/** Calendar date in the configured timezone (default Europe/London). */
export function getZonedDate(now: Date, timezone: string): LondonDate {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(now)
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value)
  return { year: get('year'), month: get('month'), day: get('day') }
}

export type DoorState = 'locked' | 'available' | 'catchup' | 'opened' | 'today'

/** Highest door number whose date has been reached (0 before 1 Dec, 25 after 25 Dec). */
export function latestEligibleDoor(now: Date, cfg: AdventConfig): number {
  const d = getZonedDate(now, cfg.timezone)
  if (d.year < cfg.eventYear) return 0
  if (d.year > cfg.eventYear) return TOTAL_DOORS
  if (d.month < 12) return 0
  return Math.min(d.day, TOTAL_DOORS)
}

export function isOpenCalendar(cfg: AdventConfig): boolean {
  return cfg.unlockMode === 'open' && cfg.enableOpenCalendar
}

/** Today's door number, or 0 when today is not 1-25 December of the event year. */
export function todaysDoor(now: Date, cfg: AdventConfig): number {
  const d = getZonedDate(now, cfg.timezone)
  return d.year === cfg.eventYear && d.month === 12 && d.day <= TOTAL_DOORS ? d.day : 0
}

export interface UnlockInput {
  now: Date
  cfg: AdventConfig
  /** Doors unlocked through the manual catch-up button. */
  caughtUp: boolean
}

/** Central rule: can this door be opened right now? */
export function isDoorOpenable(door: number, { now, cfg, caughtUp }: UnlockInput): boolean {
  if (door < 1 || door > TOTAL_DOORS) return false
  if (isOpenCalendar(cfg)) return true
  const latest = latestEligibleDoor(now, cfg)
  if (latest === 0) return false
  if (door === latest) return true
  if (door > latest) return false
  if (!cfg.allowPreviousDoors) return false
  if (cfg.unlockMode === 'manual') return caughtUp
  return true
}

export function catchUpAvailable({ now, cfg, caughtUp }: UnlockInput): boolean {
  if (cfg.unlockMode !== 'manual' || !cfg.enableCatchUp || !cfg.allowPreviousDoors || caughtUp) return false
  return latestEligibleDoor(now, cfg) > 1
}

export function doorState(door: number, opened: ReadonlySet<number>, input: UnlockInput): DoorState {
  if (!isDoorOpenable(door, input)) {
    const latest = latestEligibleDoor(input.now, input.cfg)
    if (input.cfg.unlockMode === 'manual' && input.cfg.allowPreviousDoors && door < latest) return 'catchup'
    return 'locked'
  }
  if (opened.has(door)) return 'opened'
  return door === todaysDoor(input.now, input.cfg) ? 'today' : 'available'
}

/** Days until 25 December in the configured timezone (0 on/after Christmas Day). */
export function daysUntilChristmas(now: Date, cfg: AdventConfig): number {
  const d = getZonedDate(now, cfg.timezone)
  const today = Date.UTC(d.year, d.month - 1, d.day)
  const xmas = Date.UTC(cfg.eventYear, 11, 25)
  return Math.max(0, Math.round((xmas - today) / 86400000))
}
