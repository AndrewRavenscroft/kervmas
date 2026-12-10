// Builds teams/kervmas-teams-app.zip.
// Usage (PowerShell): $env:APP_ID='<new guid>'; $env:APP_URL='https://example.com/'; npm run teams:package
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const appId = process.env.APP_ID
const appUrl = process.env.APP_URL ?? (process.env.APP_HOST ? `https://${process.env.APP_HOST}/` : '')
if (!appId || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(appId) || !appUrl) {
  console.error('Set APP_ID to a GUID and APP_URL to the HTTPS app URL (including its path).')
  process.exit(1)
}
let url
try {
  url = new URL(appUrl)
} catch {
  console.error('APP_URL must be a valid HTTPS URL.')
  process.exit(1)
}
if (url.protocol !== 'https:' || url.username || url.password || url.port || url.search || url.hash) {
  console.error('APP_URL must be an HTTPS URL without credentials, a port, a query, or a fragment.')
  process.exit(1)
}
if (!url.pathname.endsWith('/')) url.pathname += '/'
const manifest = readFileSync('teams/manifest.json', 'utf8')
  .replaceAll('{{APP_ID}}', appId)
  .replaceAll('{{APP_URL}}', url.href)
  .replaceAll('{{HOSTNAME}}', url.hostname)
JSON.parse(manifest)
const dir = 'teams/.package'
rmSync(dir, { recursive: true, force: true })
mkdirSync(dir, { recursive: true })
writeFileSync(`${dir}/manifest.json`, manifest)
for (const f of ['color.png', 'outline.png']) writeFileSync(`${dir}/${f}`, readFileSync(`public/icons/${f}`))
const out = 'teams/kervmas-teams-app.zip'
rmSync(out, { force: true })
if (process.platform === 'win32') {
  execFileSync('powershell', ['-NoProfile', '-Command', `Compress-Archive -Path '${dir}/*' -DestinationPath '${out}'`], { stdio: 'inherit' })
} else {
  execFileSync('zip', ['-j', '-r', out, dir], { stdio: 'inherit' })
}
rmSync(dir, { recursive: true, force: true })
console.log(`Wrote ${out}`)
