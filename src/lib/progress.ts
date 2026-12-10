const key = (year: number) => `kervmas:${year}:progress`

export interface Progress {
  opened: number[]
  caughtUp: boolean
}

export function loadProgress(year: number): Progress {
  try {
    const raw = localStorage.getItem(key(year))
    if (!raw) return { opened: [], caughtUp: false }
    const p = JSON.parse(raw) as Partial<Progress>
    return {
      opened: Array.isArray(p.opened) ? p.opened.filter((n) => Number.isInteger(n)) : [],
      caughtUp: p.caughtUp === true,
    }
  } catch {
    return { opened: [], caughtUp: false }
  }
}

export function saveProgress(year: number, p: Progress) {
  try {
    localStorage.setItem(key(year), JSON.stringify(p))
  } catch {
    /* storage unavailable (e.g. blocked in an embedded tab) – progress just won't persist */
  }
}
