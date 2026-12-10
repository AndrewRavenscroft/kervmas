import { useCallback, useEffect, useMemo, useState } from 'react'
import { adventConfig, type AdventConfig, type UnlockMode } from '../config'
import { loadProgress, saveProgress } from './progress'
import { catchUpAvailable, daysUntilChristmas, doorState, isDoorOpenable, latestEligibleDoor, TOTAL_DOORS, type DoorState } from './unlock'

export interface DevOverrides {
  /** YYYY-MM-DD, interpreted as that calendar day in the configured timezone. */
  date?: string
  mode?: UnlockMode
}

/** Dev-only: allows ?date=2026-12-10&mode=open. Always ignored in production builds. */
function readQueryOverrides(): DevOverrides {
  if (!import.meta.env.DEV) return {}
  const q = new URLSearchParams(window.location.search)
  const mode = q.get('mode')
  return {
    date: q.get('date') ?? undefined,
    mode: mode === 'standard' || mode === 'manual' || mode === 'open' ? mode : undefined,
  }
}

export function useAdvent(base: AdventConfig = adventConfig) {
  const [dev, setDev] = useState<DevOverrides>(readQueryOverrides)
  const [tick, setTick] = useState(() => Date.now())
  const [progress, setProgress] = useState(() => loadProgress(base.eventYear))

  useEffect(() => {
    const t = setInterval(() => setTick(Date.now()), 60_000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => saveProgress(base.eventYear, progress), [base.eventYear, progress])

  const cfg = useMemo<AdventConfig>(() => {
    if (!import.meta.env.DEV || !dev.mode) return base
    // Dev preview may force open mode without editing the production config.
    return { ...base, unlockMode: dev.mode, enableOpenCalendar: dev.mode === 'open' ? true : base.enableOpenCalendar }
  }, [base, dev.mode])

  const now = useMemo(() => (import.meta.env.DEV && dev.date ? new Date(`${dev.date}T12:00:00Z`) : new Date(tick)), [dev.date, tick])

  const input = useMemo(() => ({ now, cfg, caughtUp: progress.caughtUp }), [now, cfg, progress.caughtUp])
  const opened = useMemo(() => new Set(progress.opened), [progress.opened])

  const markOpened = useCallback((d: number) => setProgress((p) => (p.opened.includes(d) ? p : { ...p, opened: [...p.opened, d] })), [])
  const catchUp = useCallback(() => setProgress((p) => ({ ...p, caughtUp: true })), [])
  const resetProgress = useCallback(() => setProgress({ opened: [], caughtUp: false }), [])

  return {
    cfg,
    now,
    opened,
    markOpened,
    catchUp,
    resetProgress,
    dev,
    setDev,
    stateOf: (d: number): DoorState => doorState(d, opened, input),
    canOpen: (d: number) => isDoorOpenable(d, input),
    showCatchUp: catchUpAvailable(input),
    latest: latestEligibleDoor(now, cfg),
    daysLeft: daysUntilChristmas(now, cfg),
    total: TOTAL_DOORS,
  }
}
