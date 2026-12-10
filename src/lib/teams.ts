import * as microsoftTeams from '@microsoft/teams-js'

export type TeamsTheme = 'default' | 'dark' | 'contrast'

const normalise = (t?: string): TeamsTheme => (t === 'dark' ? 'dark' : t === 'contrast' ? 'contrast' : 'default')

export function applyTheme(theme: TeamsTheme) {
  document.documentElement.dataset.theme = theme
}

/** Likely inside Teams (iframe or Teams desktop/mobile user agent). Standalone browsers skip the SDK entirely. */
function maybeInTeams(): boolean {
  try {
    return window.self !== window.top || /Teams\//i.test(navigator.userAgent)
  } catch {
    return true
  }
}

/** Initialises the Teams SDK when hosted in Teams. Resolves false in a normal browser. */
export async function initTeams(): Promise<boolean> {
  if (!maybeInTeams()) return false
  try {
    await Promise.race([
      microsoftTeams.app.initialize(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Teams init timeout')), 2500)),
    ])
    const ctx = await microsoftTeams.app.getContext()
    applyTheme(normalise(ctx.app.theme))
    microsoftTeams.app.registerOnThemeChangeHandler((t) => applyTheme(normalise(t)))
    microsoftTeams.app.notifySuccess()
    return true
  } catch {
    return false
  }
}
