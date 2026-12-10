// Builds teams/kervmas-teams-app.zip.
// Usage (PowerShell): $env:APP_ID='<new guid>'; $env:APP_HOST='<your-swa-host>'; npm run teams:package
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const appId = process.env.APP_ID
const host = process.env.APP_HOST
if (!appId || !host) {
  console.error('Set APP_ID (a new GUID) and APP_HOST (e.g. kervmas.azurestaticapps.net).')
  process.exit(1)
}
const manifest = readFileSync('teams/manifest.json', 'utf8').replaceAll('{{APP_ID}}', appId).replaceAll('{{HOSTNAME}}', host)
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
