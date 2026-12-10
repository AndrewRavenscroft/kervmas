import { execFileSync, spawnSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, mkdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { runInNewContext } from 'node:vm'
import { afterEach, describe, expect, it, vi } from 'vitest'

const root = resolve('.')
const appId = '12345678-1234-4123-8123-123456789abc'
let temp = ''

afterEach(() => {
  if (temp) rmSync(temp, { recursive: true, force: true })
  temp = ''
})

function packageApp(appUrl: string) {
  temp = mkdtempSync(join(tmpdir(), 'kervmas-test-'))
  mkdirSync(join(temp, 'teams'))
  mkdirSync(join(temp, 'public', 'icons'), { recursive: true })
  copyFileSync(join(root, 'teams', 'manifest.json'), join(temp, 'teams', 'manifest.json'))
  for (const icon of ['color.png', 'outline.png']) {
    copyFileSync(join(root, 'public', 'icons', icon), join(temp, 'public', 'icons', icon))
  }
  return spawnSync(process.execPath, [join(root, 'scripts', 'build-teams-package.mjs')], {
    cwd: temp,
    env: { ...process.env, APP_ID: appId, APP_URL: appUrl },
    encoding: 'utf8',
  })
}

describe('Teams package', () => {
  it('uses the entire app path for tabs and only the hostname for validDomains', () => {
    const result = packageApp('https://example.github.io/kervmas')
    expect(result.status, result.stderr).toBe(0)
    const zip = join(temp, 'teams', 'kervmas-teams-app.zip')
    let json: string
    if (process.platform === 'win32') {
      execFileSync('powershell', ['-NoProfile', '-Command', 'Expand-Archive -LiteralPath $env:ZIP_PATH -DestinationPath $env:DEST_PATH'], {
        env: { ...process.env, ZIP_PATH: zip, DEST_PATH: join(temp, 'extracted') },
      })
      json = readFileSync(join(temp, 'extracted', 'manifest.json'), 'utf8')
    } else {
      json = execFileSync('unzip', ['-p', zip, 'manifest.json'], { encoding: 'utf8' })
    }
    const manifest = JSON.parse(json)
    expect(manifest.staticTabs[0].contentUrl).toBe('https://example.github.io/kervmas/')
    expect(manifest.configurableTabs[0].configurationUrl).toBe('https://example.github.io/kervmas/configure.html')
    expect(manifest.developer.privacyUrl).toBe('https://example.github.io/kervmas/privacy.html')
    expect(manifest.validDomains).toEqual(['example.github.io'])
  }, 20000)

  it('rejects a non-HTTPS app URL', () => {
    const result = packageApp('http://example.com/kervmas/')
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain('HTTPS')
  })
})

describe('Teams tab configuration', () => {
  it('saves the app base path rather than the domain root', async () => {
    let save: ((event: { notifySuccess: () => void; notifyFailure: () => void }) => Promise<void>) | undefined
    const setConfig = vi.fn().mockResolvedValue(undefined)
    const success = vi.fn()
    const microsoftTeams = {
      app: { initialize: vi.fn().mockResolvedValue(undefined) },
      pages: {
        config: {
          setValidityState: vi.fn(),
          registerOnSaveHandler: (handler: typeof save) => { save = handler },
          setConfig,
        },
      },
    }
    const code = readFileSync(join(root, 'public', 'configure.js'), 'utf8')
    runInNewContext(code, {
      microsoftTeams,
      window: { location: { href: 'https://example.github.io/kervmas/configure.html?x=1' } },
      URL,
    })
    await vi.waitFor(() => expect(save).toBeDefined())
    await save!({ notifySuccess: success, notifyFailure: vi.fn() })
    expect(setConfig).toHaveBeenCalledWith(expect.objectContaining({
      contentUrl: 'https://example.github.io/kervmas/',
      websiteUrl: 'https://example.github.io/kervmas/',
    }))
    expect(success).toHaveBeenCalledOnce()
  })
})
