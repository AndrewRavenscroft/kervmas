import type { DevOverrides } from '../lib/useAdvent'

/** Development-only preview controls. Rendered only when import.meta.env.DEV is true. */
export function DevPanel({ dev, setDev, onReset }: { dev: DevOverrides; setDev: (d: DevOverrides) => void; onReset: () => void }) {
  return (
    <aside aria-label="Developer preview controls" className="fixed bottom-2 left-2 z-40 max-w-xs space-y-2 rounded-xl border border-white/30 bg-black/80 p-3 text-xs text-white">
      <p className="font-bold">🛠 Dev preview (not shown in production)</p>
      <label className="block">
        Simulated date (London)
        <input type="date" value={dev.date ?? ''} onChange={(e) => setDev({ ...dev, date: e.target.value || undefined })} className="ml-2 rounded bg-white/20 px-1" />
      </label>
      <label className="block">
        Mode
        <select value={dev.mode ?? ''} onChange={(e) => setDev({ ...dev, mode: (e.target.value || undefined) as DevOverrides['mode'] })} className="ml-2 rounded bg-white/20 px-1">
          <option value="">config default</option>
          <option value="standard">standard</option>
          <option value="manual">manual catch-up</option>
          <option value="open">open calendar</option>
        </select>
      </label>
      <button onClick={onReset} className="rounded bg-white/20 px-2 py-1">Reset progress</button>
    </aside>
  )
}
