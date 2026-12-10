export type UnlockMode = 'standard' | 'manual' | 'open'

export interface AdventConfig {
  eventYear: number
  timezone: string
  /** standard: auto-unlock by date. manual: past doors need the catch-up button. open: everything open (needs enableOpenCalendar). */
  unlockMode: UnlockMode
  allowPreviousDoors: boolean
  enableCatchUp: boolean
  /** Safety switch: 'open' mode is ignored unless this is true. */
  enableOpenCalendar: boolean
}

export const adventConfig: AdventConfig = {
  eventYear: 2026,
  timezone: 'Europe/London',
  unlockMode: 'standard',
  allowPreviousDoors: true,
  enableCatchUp: true,
  enableOpenCalendar: false,
}
