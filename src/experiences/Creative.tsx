import { useRef, useState } from 'react'
import { motion } from 'motion/react'
import { Download, Eraser, Sparkles, Trash2 } from 'lucide-react'

const ORNAMENTS = [
  { id: 'star', e: '⭐', label: 'Star' },
  { id: 'ball-red', e: '🔴', label: 'Red bauble' },
  { id: 'ball-gold', e: '🟡', label: 'Gold bauble' },
  { id: 'bell', e: '🔔', label: 'Bell' },
  { id: 'candy', e: '🍬', label: 'Sweet' },
  { id: 'gift', e: '🎁', label: 'Present' },
  { id: 'sock', e: '🧦', label: 'Stocking' },
  { id: 'snow', e: '❄️', label: 'Snowflake' },
]

const SLOTS = [
  [50, 8], [42, 28], [58, 28], [34, 46], [50, 46], [66, 46],
  [26, 64], [42, 64], [58, 64], [74, 64], [18, 82], [34, 82], [50, 82], [66, 82], [82, 82],
]

export function Tree({ fact }: { fact: string }) {
  const [placed, setPlaced] = useState<Record<number, string>>({})
  const [sel, setSel] = useState<string>('ball-red')
  const [lights, setLights] = useState(true)
  const emoji = (id: string) => ORNAMENTS.find((o) => o.id === id)?.e ?? ''

  const place = (slot: number, id: string) => setPlaced((p) => ({ ...p, [slot]: id }))
  const clickSlot = (slot: number) => {
    if (placed[slot] && placed[slot] === sel) {
      setPlaced((p) => { const n = { ...p }; delete n[slot]; return n })
    } else place(slot, sel)
  }

  return (
    <div className="text-center">
      <p className="mb-3 text-sm opacity-90">Choose a decoration, then tap or press Enter on a spot. On a mouse you can also drag a decoration onto the tree. Choose the same decoration again to remove it.</p>
      <div className="mb-3 flex flex-wrap justify-center gap-2" role="radiogroup" aria-label="Decorations">
        {ORNAMENTS.map((o) => (
          <button
            key={o.id}
            role="radio"
            aria-checked={sel === o.id}
            aria-label={o.label}
            draggable
            onDragStart={(e) => { e.dataTransfer.setData('text/plain', o.id); setSel(o.id) }}
            onClick={() => setSel(o.id)}
            className={`grid h-12 w-12 cursor-grab place-items-center rounded-xl border text-2xl ${sel === o.id ? 'border-amber-300 bg-white/30' : 'border-white/20 bg-white/10'}`}
          >
            {o.e}
          </button>
        ))}
      </div>
      <div className="relative mx-auto aspect-[4/5] w-full max-w-sm">
        <svg viewBox="0 0 100 125" className="absolute inset-0 h-full w-full" aria-hidden>
          <rect x="44" y="100" width="12" height="20" fill="#6d4c41" />
          <polygon points="50,10 82,62 18,62" fill="#1b7a3a" />
          <polygon points="50,34 88,84 12,84" fill="#17803a" />
          <polygon points="50,58 94,110 6,110" fill="#146c32" />
          {lights && Array.from({ length: 16 }, (_, i) => {
            const t = i / 16
            return <circle key={i} className="bulb" cx={50 + Math.sin(i * 2.1) * (8 + t * 36)} cy={20 + t * 84} r="1.6" fill={['#ff5252', '#ffd54f', '#4fc3f7', '#69f0ae'][i % 4]} style={{ animationDelay: `${(i % 5) * 0.3}s` }} />
          })}
        </svg>
        {SLOTS.map(([x, y], i) => (
          <button
            key={i}
            aria-label={`Spot ${i + 1}${placed[i] ? `, has ${ORNAMENTS.find((o) => o.id === placed[i])?.label}` : ', empty'}`}
            onClick={() => clickSlot(i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); const id = e.dataTransfer.getData('text/plain'); if (id) place(i, id) }}
            className={`absolute grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-xl ${placed[i] ? '' : 'border border-dashed border-white/40 bg-white/5 hover:bg-white/20'}`}
            style={{ left: `${x}%`, top: `${y}%` }}
          >
            {placed[i] ? (
              <motion.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring' }}>{emoji(placed[i])}</motion.span>
            ) : null}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <button className="btn-ghost" aria-pressed={lights} onClick={() => setLights(!lights)}>💡 Lights {lights ? 'on' : 'off'}</button>
        <button className="btn-ghost" onClick={() => setPlaced({})}><Trash2 size={16} aria-hidden /> Clear</button>
        <button className="btn-ghost" onClick={() => setPlaced(Object.fromEntries(SLOTS.map((_, i) => [i, ORNAMENTS[Math.floor(Math.random() * ORNAMENTS.length)].id])))}><Sparkles size={16} aria-hidden /> Surprise me</button>
      </div>
      <p className="mx-auto mt-4 max-w-md rounded-xl bg-white/10 p-3 text-sm">💡 {fact}</p>
    </div>
  )
}

type Stroke = [number, number][]

const R = 90

export function Snowflake({ fact }: { fact: string }) {
  const [strokes, setStrokes] = useState<Stroke[]>([[[0, 0], [0, -R]]])
  const [cur, setCur] = useState<Stroke | null>(null)
  const [dist, setDist] = useState(50)
  const [len, setLen] = useState(25)
  const svg = useRef<SVGSVGElement>(null)

  const pt = (e: React.PointerEvent): [number, number] => {
    const r = svg.current!.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * 200 - 100, ((e.clientY - r.top) / r.height) * 200 - 100]
  }
  const down = (e: React.PointerEvent) => { (e.target as Element).setPointerCapture?.(e.pointerId); setCur([pt(e)]) }
  const move = (e: React.PointerEvent) => { if (cur) setCur([...cur, pt(e)]) }
  const up = () => { if (cur && cur.length > 1) setStrokes([...strokes, cur]); setCur(null) }

  const addBranch = (d = dist, l = len) => {
    const a = Math.PI / 4
    setStrokes((s) => [...s, [[0, -d], [Math.sin(a) * l, -d - Math.cos(a) * l]]])
  }
  const surprise = () => {
    const n = 3 + Math.floor(Math.random() * 4)
    const next: Stroke[] = [[[0, 0], [0, -R]]]
    for (let i = 0; i < n; i++) {
      const d = 15 + Math.random() * 65, l = 10 + Math.random() * 30, a = Math.PI / (3 + Math.random() * 2)
      next.push([[0, -d], [Math.sin(a) * l, -d - Math.cos(a) * l]])
    }
    setStrokes(next)
  }
  const all = cur ? [...strokes, cur] : strokes
  const markup = (
    <>
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 60})`}>
          {[1, -1].map((m) => (
            <g key={m} transform={`scale(${m},1)`}>
              {all.map((s, k) => <polyline key={k} points={s.map((p) => p.join(',')).join(' ')} fill="none" stroke="#e8f6ff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />)}
            </g>
          ))}
        </g>
      ))}
    </>
  )

  const download = () => {
    const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200" style="background:#0b1d46">${svg.current?.querySelector('g.art')?.outerHTML ?? ''}</svg>`
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' }))
    a.download = 'my-kervmas-snowflake.svg'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="grid items-start gap-5 sm:grid-cols-2">
      <svg
        ref={svg}
        viewBox="-100 -100 200 200"
        role="img"
        aria-label="Snowflake canvas. Draw with a mouse or finger, or use the controls."
        className="aspect-square w-full touch-none rounded-2xl bg-[#0b1d46] shadow-[0_0_40px_rgba(120,180,255,.4)]"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerLeave={up}
      >
        <g className="art" style={{ filter: 'drop-shadow(0 0 3px #9fd8ff)' }}>{markup}</g>
      </svg>
      <div className="space-y-3">
        <p className="text-sm">Draw on the canvas and your lines are mirrored six ways. Or use the controls:</p>
        <label className="block text-sm">Position along arm
          <input type="range" min={10} max={85} value={dist} onChange={(e) => setDist(+e.target.value)} className="w-full" />
        </label>
        <label className="block text-sm">Branch length
          <input type="range" min={8} max={40} value={len} onChange={(e) => setLen(+e.target.value)} className="w-full" />
        </label>
        <div className="flex flex-wrap gap-2">
          <button className="btn" onClick={() => addBranch()}>Add branch</button>
          <button className="btn-ghost" onClick={surprise}><Sparkles size={16} aria-hidden /> Surprise me</button>
          <button className="btn-ghost" onClick={() => setStrokes(strokes.slice(0, -1))} disabled={strokes.length <= 1}>Undo</button>
          <button className="btn-ghost" onClick={() => setStrokes([[[0, 0], [0, -R]]])}><Eraser size={16} aria-hidden /> Clear</button>
          <button className="btn-ghost" onClick={download}><Download size={16} aria-hidden /> Save</button>
        </div>
        <p className="rounded-xl bg-white/10 p-3 text-sm">❄️ {fact}</p>
      </div>
    </div>
  )
}
