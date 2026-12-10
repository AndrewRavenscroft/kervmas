# 🎄 Kervmas – 25 Days of Christmas Magic

An interactive advent calendar for Kerv employees. React + TypeScript + Tailwind CSS 4 + Motion + Lucide. Runs in any browser, as a Microsoft Teams personal app, or as a channel tab. No sign-in, no scores, no personal data.

## Quick start

```powershell
npm install
npm run dev      # http://localhost:5173
npm test         # unlock logic, app behaviour, accessibility (axe) for all 25 experiences
npm run build    # type-check + production build into dist/
```

## Configuration (`src/config.ts`)

```ts
export const adventConfig = {
  eventYear: 2026,
  timezone: 'Europe/London',
  unlockMode: 'standard',   // 'standard' | 'manual' | 'open'
  allowPreviousDoors: true,
  enableCatchUp: true,
  enableOpenCalendar: false,
}
```

All unlock rules live in `src/lib/unlock.ts`.

| Mode | Behaviour |
|---|---|
| `standard` (default) | Doors unlock on their December date (Europe/London). Earlier doors stay open. Future doors stay locked. |
| `manual` | Only today's door is open until the user presses **🎁 Unlock Previous Doors**, which opens all eligible past doors (celebration animation, saved locally). |
| `open` | All 25 doors open. Only honoured when `enableOpenCalendar` is `true`. For previews and demos. |

Before 1 December every door is locked (unless open mode is on). After 25 December every door is available.

## Development preview

In `npm run dev` a **Preview** panel lets you pick any date and unlock mode, and `?date=2026-12-10&mode=manual` works too. These controls are compiled out of production builds (`import.meta.env.DEV`). To demo in production, set `unlockMode: 'open'` and `enableOpenCalendar: true` deliberately.

## The 25 experiences

Cracker, history quiz, decorate-a-tree (drag, or select-then-place with keyboard/touch), Victorian fact deck, emoji movie game, mystery presents, Christmas around the world, wildlife cards, snowflake studio (SVG export), record-player music facts, riddles, memory pairs, snow globe, timeline, lights game, word scramble, cottage and market scenes, world and wildlife quizzes, joke club, solstice facts, carol quiz, Christmas Eve presents and a finale. Content and sources are in `src/experiences/content.ts`.

The original AI-generated village artwork is in `public/village.png`. Door markers are positioned over its landmarks in `src/components/Door.tsx`; changing the artwork may require adjusting those positions. On narrow screens the village can be scrolled horizontally.
The Kerv bauble uses the user-supplied logo in `public/kerv-bauble.png`; confirm brand approval before distribution.

### Fact review

Facts were written from general knowledge and linked to sources listed in [`docs/SOURCES.md`](docs/SOURCES.md) (`npm run sources:doc` regenerates it; `node scripts/check-sources.mts` checks that URLs respond). **A human must review the facts against those sources before launch.** Britannica pages return 403 to automated checks, so they need manual confirmation.

## Accessibility & motion

Keyboard-operable doors and games, labelled dialogs with Esc and focus trap, visible focus, drag alternatives, and `prefers-reduced-motion` support (static snow, instant doors, no bursts). Progress is saved only in `localStorage` (`kervmas:<year>:progress`).

Day 10 includes original synthesised instrumental versions of the public-domain compositions “Silent Night” and “Jingle Bells”. The other records currently contain facts only.

## Microsoft Teams

`src/lib/teams.ts` initialises the Teams JS SDK only when hosted inside Teams (the site works fine without it) and follows Teams light/dark/high-contrast themes.

1. Create a new app GUID and decide the final HTTPS URL.
2. `$env:APP_ID='<guid>'; $env:APP_URL='https://example.com/path/'; npm run teams:package` → `teams/kervmas-teams-app.zip`. Include the path when hosting below the domain root.
3. Sideload via Teams → Apps → Manage your apps → Upload a custom app, or submit to your tenant's admin centre for internal distribution.

The manifest (`teams/manifest.json`) defines a personal tab and a channel/group-chat configurable tab (`public/configure.html`). The icons in `public/icons` are generated placeholders (`npm run icons`) – **replace them with approved Kerv assets**. `public/privacy.html` and `terms.html` are placeholders for approved text.

## GitHub Pages

The public site is hosted using GitHub Pages. `.github/workflows/github-pages.yml` builds and deploys only when manually started from the Actions tab. It uses the repository name as the Vite base path; for a local production-style build use `npm run build -- --base=/kervmas/`.

The Azure Static Web Apps configuration below does not apply on GitHub Pages, which does not use `staticwebapp.config.json`. Verify its response headers and Teams embedding separately before distribution.

## Azure Static Web Apps (not deployed)

- `public/staticwebapp.config.json`: SPA fallback, HSTS, CSP `frame-ancestors` for Teams/Office hosts, caching. Do not add `X-Frame-Options: DENY`.
- `.github/workflows/azure-static-web-apps.yml`: tests and builds on pushes and pull requests; deployment runs only when manually requested.

When approved: create the Static Web App (Free/Standard), add its deployment token as the repo secret `AZURE_STATIC_WEB_APPS_API_TOKEN`, then manually run the GitHub Actions workflow. HTTPS is enforced by SWA. If the site must be limited to Kerv staff, configure Entra ID authentication and confirm that Teams tabs still load.

## Known gaps

- The Teams package icons and privacy and terms pages still need approval.
- Not tested inside a real Teams client.
