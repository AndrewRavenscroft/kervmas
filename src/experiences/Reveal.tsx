import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight, Check, Play, Pause } from 'lucide-react'
import { Burst } from '../components/Burst'
import { startFestiveAudio, type MelodyId } from '../lib/festiveAudio'
import type { Country, Fact, Gift, Hotspot, Joke, TimelineEvent, Track } from './types'

export function Cracker({ jokes }: { jokes: Joke[] }) {
  const reduce = useReducedMotion()
  const [pulled, setPulled] = useState(false)
  const [n, setN] = useState(0)
  const [burst, setBurst] = useState(0)
  const [joke, setJoke] = useState<Joke>(jokes[0])

  const pull = () => {
    if (pulled) return
    const next = jokes[Math.floor(Math.random() * jokes.length)]
    setJoke(next)
    setPulled(true)
    setBurst((b) => b + 1)
  }
  const again = () => { setPulled(false); setN(n + 1) }

  const half = (side: 1 | -1) => (
    <motion.div
      key={`${n}-${side}`}
      animate={{ x: pulled ? side * (reduce ? 20 : 90) : 0, rotate: pulled ? side * 6 : 0 }}
      transition={{ type: 'spring', stiffness: 160, damping: 12 }}
      className="relative h-20 w-28 bg-gradient-to-b from-red-500 to-red-800 shadow-lg"
      style={{ borderRadius: side === 1 ? '10px 36px 36px 10px' : '36px 10px 10px 36px' }}
    >
      <div className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 bg-yellow-300/80" />
      <div className="absolute inset-x-3 top-2 h-1 rounded bg-white/50" />
    </motion.div>
  )

  return (
    <div className="text-center">
      <p className="mb-6">{pulled ? 'Snap! Here’s what was inside:' : 'Pull the cracker – click, tap or press the button.'}</p>
      <div className="relative mx-auto flex h-28 max-w-sm items-center justify-center">
        {half(-1)}
        <motion.button
          aria-label="Pull the cracker"
          onClick={pull}
          drag={pulled ? false : 'x'}
          dragConstraints={{ left: 0, right: 0 }}
          dragSnapToOrigin
          onDragEnd={(_, i) => Math.abs(i.offset.x) > 40 && pull()}
          className="relative z-10 -mx-2 h-12 w-12 rounded-full bg-yellow-300 text-xl shadow-lg"
          animate={{ scale: pulled ? [1, 1.8, 0] : 1, opacity: pulled ? [1, 1, 0] : 1 }}
        >
          💥
        </motion.button>
        {half(1)}
      </div>
      <AnimatePresence>
        {pulled && (
          <motion.div initial={{ opacity: 0, y: 30, rotate: -4 }} animate={{ opacity: 1, y: 0, rotate: 0 }} className="mx-auto mt-6 max-w-sm rounded-md bg-amber-50 p-5 text-left text-stone-900 shadow-xl" role="status">
            <p className="text-3xl">👑</p>
            <p className="font-display text-lg">{joke.setup}</p>
            <p className="mt-2 font-bold text-red-700">{joke.punch}</p>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="mt-5">
        {pulled ? <button className="btn" onClick={again}>Pull another cracker</button> : <button className="btn" onClick={pull}>🎉 Pull!</button>}
      </div>
      <Burst trigger={burst} />
    </div>
  )
}

export function Jokes({ jokes }: { jokes: Joke[] }) {
  const [i, setI] = useState(0)
  const [reveal, setReveal] = useState(false)
  const j = jokes[i]
  return (
    <div className="text-center">
      <div className="relative mx-auto max-w-md overflow-hidden rounded-3xl p-6" style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(255,230,150,.35), transparent 65%)' }}>
        <p className="text-6xl" aria-hidden>⛄</p>
        <p className="mt-3 font-display text-xl">{j.setup}</p>
        {reveal ? (
          <motion.p initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-4 text-2xl font-bold text-amber-300" role="status">
            {j.punch} <span aria-hidden>🥁</span>
          </motion.p>
        ) : (
          <p className="mt-4 italic opacity-70">…</p>
        )}
      </div>
      <div className="mt-4 flex justify-center gap-2">
        {!reveal && <button className="btn" onClick={() => setReveal(true)}>Drumroll… punchline!</button>}
        <button className="btn-ghost" onClick={() => { setI((i + 1) % jokes.length); setReveal(false) }}>Next act</button>
      </div>
      <p className="mt-3 text-sm opacity-70">Joke {i + 1} of {jokes.length}</p>
    </div>
  )
}

const WRAP = ['#c62828', '#2e7d32', '#1565c0', '#f9a825', '#6a1b9a']

export function Presents({ gifts }: { gifts: Gift[] }) {
  const [open, setOpen] = useState<number | null>(null)
  const [seen, setSeen] = useState<Set<number>>(new Set())
  const [burst, setBurst] = useState(0)
  const pick = (i: number) => { setOpen(i); setSeen(new Set(seen).add(i)); setBurst((b) => b + 1) }
  const g = open !== null ? gifts[open] : null
  return (
    <div className="text-center">
      <p className="mb-4">Choose a present to open.</p>
      <div className="flex flex-wrap justify-center gap-4">
        {gifts.map((_, i) => (
          <motion.button
            key={i}
            whileHover={{ y: -6, rotate: i % 2 ? 3 : -3 }}
            whileTap={{ scale: 0.92 }}
            aria-label={`Present ${i + 1}${seen.has(i) ? ' (opened)' : ''}`}
            aria-pressed={open === i}
            onClick={() => pick(i)}
            className="relative h-24 w-24 rounded-lg shadow-lg"
            style={{ background: WRAP[i % WRAP.length] }}
          >
            <span className="absolute inset-y-0 left-1/2 w-4 -translate-x-1/2 bg-yellow-300" />
            <span className="absolute inset-x-0 top-1/2 h-4 -translate-y-1/2 bg-yellow-300" />
            <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-2xl">{seen.has(i) ? '🎀' : '🎀'}</span>
            {seen.has(i) && <Check className="absolute bottom-1 right-1 rounded-full bg-black/50 p-0.5" size={18} aria-hidden />}
          </motion.button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        {g && (
          <motion.div key={open} initial={{ opacity: 0, scale: 0.6, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0 }} className="glass mx-auto mt-6 max-w-md p-5" role="status">
            <p className="text-5xl">{g.emoji}</p>
            <p className="mt-2 font-display text-xl">{g.title}</p>
            <p className="mt-1">{g.text}</p>
          </motion.div>
        )}
      </AnimatePresence>
      <Burst trigger={burst} count={18} />
    </div>
  )
}

export function FactDeck({ facts, variant }: { facts: Fact[]; variant: 'victorian' | 'solstice' }) {
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const go = (d: number) => { setDir(d); setI((i + d + facts.length) % facts.length) }
  const f = facts[i]
  const skin = variant === 'victorian' ? 'bg-amber-100 text-stone-900 font-serif border-amber-800/40' : 'bg-gradient-to-b from-orange-300 to-rose-400 text-stone-900 border-white/50'
  return (
    <div className="text-center">
      <div className="relative mx-auto h-72 max-w-md overflow-hidden">
        <AnimatePresence custom={dir} mode="popLayout">
          <motion.article
            key={i}
            custom={dir}
            initial={{ x: dir * 120, opacity: 0, rotate: dir * 4 }}
            animate={{ x: 0, opacity: 1, rotate: 0 }}
            exit={{ x: -dir * 120, opacity: 0 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) => { if (info.offset.x < -60) go(1); else if (info.offset.x > 60) go(-1) }}
            className={`absolute inset-0 rounded-2xl border-4 p-6 shadow-2xl ${skin}`}
          >
            <p className="text-5xl">{f.emoji}</p>
            <h3 className="mt-2 text-2xl font-bold">{f.title}</h3>
            <p className="mt-2 text-lg leading-snug">{f.text}</p>
          </motion.article>
        </AnimatePresence>
      </div>
      <div className="mt-3 flex items-center justify-center gap-3">
        <button className="btn-ghost" aria-label="Previous fact" onClick={() => go(-1)}><ChevronLeft aria-hidden /></button>
        <span aria-live="polite">{i + 1} / {facts.length}</span>
        <button className="btn-ghost" aria-label="Next fact" onClick={() => go(1)}><ChevronRight aria-hidden /></button>
      </div>
    </div>
  )
}

export function Wildlife({ facts }: { facts: Fact[] }) {
  const [flipped, setFlipped] = useState<Set<number>>(new Set())
  const toggle = (i: number) => setFlipped((s) => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n })
  return (
    <div>
      <p className="mb-3 text-center">Tap a card to flip it.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {facts.map((f, i) => {
          const on = flipped.has(i)
          return (
            <button key={f.title} aria-pressed={on} onClick={() => toggle(i)} className="min-h-40 text-left [perspective:900px]">
              <motion.div animate={{ rotateY: on ? 180 : 0 }} transition={{ duration: 0.5 }} className="relative h-full min-h-40 [transform-style:preserve-3d]">
                <div className="absolute inset-0 grid place-items-center rounded-2xl border border-white/30 bg-gradient-to-br from-sky-500/40 to-emerald-600/40 [backface-visibility:hidden]">
                  <span className="text-6xl">{f.emoji}</span>
                  <span className="font-display">{f.title}</span>
                </div>
                <div className="absolute inset-0 overflow-auto rounded-2xl border border-white/30 bg-slate-900/80 p-4 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                  <p className="text-sm">{f.text}</p>
                </div>
              </motion.div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function World({ countries }: { countries: Country[] }) {
  const [sel, setSel] = useState<number | null>(null)
  const [seen, setSeen] = useState<Set<number>>(new Set())
  const c = sel !== null ? countries[sel] : null
  return (
    <div>
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Countries">
        {countries.map((k, i) => (
          <button key={k.name} onClick={() => { setSel(i); setSeen(new Set(seen).add(i)) }} aria-pressed={sel === i} aria-label={k.name} className={`relative grid           h-20 w-24 place-items-center rounded-2xl border text-3xl transition ${sel === i ? 'border-amber-300 bg-white/25' : 'border-white/20 bg-white/10 hover:bg-white/20'}`}>
                      <span aria-hidden>{k.flag}</span>
                      <span className="text-xs font-medium" aria-hidden>{k.name}</span>
            {seen.has(i) && <span className="absolute -right-1 -top-1 rounded-full bg-emerald-500 p-0.5"><Check size={12} aria-hidden /></span>}
          </button>
        ))}
      </div>
      <div className="mt-5 min-h-32" role="status">
        {c ? (
          <motion.div key={sel} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass p-5">
            <p className="text-sm opacity-70">{c.flag} {c.name}</p>
            <h3 className="font-display text-xl">{c.title}</h3>
            <p className="mt-1">{c.text}</p>
          </motion.div>
        ) : (
          <p className="text-center opacity-80">🌍 Pick a flag to begin your trip.</p>
        )}
      </div>
    </div>
  )
}

export function Music({ tracks }: { tracks: Track[] }) {
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState('')
  const audio = useRef<{ context: AudioContext; stop?: () => void } | null>(null)
  const t = tracks[i]

  const stop = () => {
    const current = audio.current
    audio.current = null
    current?.stop?.()
    if (current) void current.context.close().catch((err: unknown) => console.error('Unable to close audio:', err))
  }

  useEffect(() => () => stop(), [])

  const play = async (melody: MelodyId) => {
    setError('')
    if (!window.AudioContext) {
      setError('Audio is not supported in this browser.')
      return
    }
    let current: { context: AudioContext; stop?: () => void } | undefined
    try {
      current = { context: new AudioContext() }
      audio.current = current
      await current.context.resume()
      if (audio.current !== current) return
      const active = current
      current.stop = startFestiveAudio(current.context, melody, () => {
        if (audio.current !== active) return
        stop()
        setPlaying(false)
      })
      setPlaying(true)
    } catch (err) {
      if (current && audio.current !== current) return
      console.error('Unable to play festive music:', err)
      stop()
      setPlaying(false)
      setError('Could not play audio. Check your sound settings and try again.')
    }
  }

  const toggle = () => {
    if (audio.current) {
      stop()
      setPlaying(false)
    } else if (t.melody) {
      void play(t.melody)
    }
  }

  const selectTrack = (index: number) => {
    if (index === i) return
    const wasPlaying = !!audio.current
    stop()
    setPlaying(false)
    setError('')
    setI(index)
    if (wasPlaying && tracks[index].melody) void play(tracks[index].melody)
  }

  return (
    <div className="grid items-center gap-5 sm:grid-cols-2">
      <div className="relative mx-auto h-56 w-56">
        <motion.div
          key={i}
          animate={{ rotate: playing && !reduce ? 360 : 0 }}
          transition={playing && !reduce ? { repeat: Infinity, duration: 3, ease: 'linear' } : { duration: 0 }}
          className="absolute inset-0 rounded-full shadow-2xl"
          style={{ background: 'repeating-radial-gradient(circle, #111 0 3px, #1c1c1c 3px 5px)' }}
        >
          <div className="absolute inset-[34%] grid place-items-center rounded-full text-center text-[10px] font-bold leading-tight text-white" style={{ background: t.colour }}>
            {t.year}
          </div>
        </motion.div>
        <motion.button
          type="button"
          className="absolute -right-4 -top-3 z-10 h-12 w-32 origin-right cursor-grab touch-none rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300 active:cursor-grabbing"
          animate={{ rotate: playing ? -10 : 35 }}
          transition={{ duration: reduce ? 0 : 0.35 }}
          drag={t.melody ? 'x' : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.15}
          dragSnapToOrigin
          onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 10) toggle() }}
          onClick={toggle}
          disabled={!t.melody}
          aria-label={!t.melody ? `No music available for ${t.title}` : playing ? 'Lift the needle and stop music' : 'Place the needle and play music'}
          aria-pressed={playing}
        >
          <span className="absolute left-2 right-2 top-1/2 h-1.5 -translate-y-1/2 rounded bg-gray-300 shadow" />
          <span className="absolute left-1 top-1/2 h-4 w-4 -translate-y-1/2 rounded bg-gray-200 shadow" />
          <span className="absolute right-0 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-gray-400 shadow" />
        </motion.button>
      </div>
      <div>
        <h3 className="font-display text-xl">{t.title}</h3>
        <p className="mt-1" role="status">{t.text}</p>
        <p className="mt-3 text-sm">{t.melody ? 'Move or tap the needle to hear our instrumental version of this song.' : 'No instrumental is available for this record yet. Choose Silent Night or Jingle Bells to listen.'}</p>
        <button className="btn-ghost mt-3" onClick={toggle} disabled={!t.melody} aria-pressed={playing}>
          {playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />} {playing ? 'Stop music' : 'Play music'}
        </button>
        {error && <p className="mt-2 text-sm" role="alert">{error}</p>}
      </div>
      <ul className="col-span-full flex flex-wrap justify-center gap-2" aria-label="Records">
        {tracks.map((k, idx) => (
          <li key={k.title}>
            <button onClick={() => selectTrack(idx)} aria-pressed={i === idx} className={`rounded-lg border px-3 py-2 text-sm ${i === idx ? 'border-amber-300 bg-white/20' : 'border-white/20 bg-white/5'}`}>
              💿 {k.title}{k.melody ? ' ♪' : ''}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Timeline({ events }: { events: TimelineEvent[] }) {
  const [i, setI] = useState(0)
  const e = events[i]
  return (
    <div>
      <div className="flex gap-2 overflow-x-auto pb-3" role="tablist" aria-label="Years">
        {events.map((ev, idx) => (
          <button key={ev.year} role="tab" aria-selected={i === idx} onClick={() => setI(idx)} className={`shrink-0 rounded-full border px-4 py-2 font-display ${i === idx ? 'border-amber-300 bg-amber-300 text-stone-900' : 'border-white/30 bg-white/10'}`}>
            {ev.year}
          </button>
        ))}
      </div>
      <motion.div key={i} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass mt-2 p-5" role="tabpanel">
        <p className="text-sm opacity-70">{e.year}</p>
        <h3 className="font-display text-2xl">{e.title}</h3>
        <p className="mt-1 text-lg">{e.text}</p>
      </motion.div>
      <div className="mt-3 flex justify-center gap-3">
        <button className="btn-ghost" aria-label="Earlier" disabled={i === 0} onClick={() => setI(i - 1)}><ChevronLeft aria-hidden /></button>
        <button className="btn-ghost" aria-label="Later" disabled={i === events.length - 1} onClick={() => setI(i + 1)}><ChevronRight aria-hidden /></button>
      </div>
    </div>
  )
}

export function SnowGlobe({ facts }: { facts: string[] }) {
  const reduce = useReducedMotion()
  const [shakes, setShakes] = useState(0)
  const flakes = useMemo(() => Array.from({ length: 36 }, (_, i) => ({ id: i, x: Math.random() * 100, d: 2 + Math.random() * 3, delay: Math.random() * 1.2, s: 4 + Math.random() * 6 })), [shakes])
  return (
    <div className="text-center">
      <motion.div
        key={shakes}
        animate={reduce ? {} : { rotate: shakes ? [0, -8, 8, -6, 6, 0] : 0 }}
        transition={{ duration: 0.6 }}
        className="relative mx-auto h-64 w-64 overflow-hidden rounded-full border-4 border-white/50 bg-gradient-to-b from-sky-300/30 to-indigo-900/60 shadow-[0_0_40px_rgba(150,200,255,.5)]"
      >
        {shakes > 0 && !reduce && flakes.map((f) => (
          <span key={f.id} aria-hidden className="flake-fall absolute top-0 rounded-full bg-white" style={{ left: `${f.x}%`, width: f.s, height: f.s, animationDuration: `${f.d + 2}s`, animationDelay: `${f.delay}s` }} />
        ))}
        <span className="absolute inset-x-0 bottom-6 text-center text-7xl" aria-hidden>⛄🌲</span>
        <span className="absolute inset-x-0 bottom-0 h-8 bg-white/80" />
      </motion.div>
      <div className="mx-auto mt-2 h-6 w-40 rounded-t-lg bg-amber-800" aria-hidden />
      <p className="mx-auto mt-4 min-h-20 max-w-md" role="status">
        {shakes ? `❄️ ${facts[(shakes - 1) % facts.length]}` : 'Give the globe a shake to see what happens.'}
      </p>
      <button className="btn mt-2" onClick={() => setShakes((s) => s + 1)}>Shake the globe</button>
    </div>
  )
}

export function Scene({ scene, hotspots }: { scene: 'cottage' | 'market'; hotspots: Hotspot[] }) {
  const [id, setId] = useState<string | null>(null)
  const h = hotspots.find((x) => x.id === id)
  return (
    <div>
      <div className="relative mx-auto aspect-[16/10] w-full max-w-xl overflow-hidden rounded-2xl border border-white/20 bg-gradient-to-b from-indigo-950 to-slate-800">
        <svg viewBox="0 0 160 100" className="absolute inset-0 h-full w-full" aria-hidden>
          {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={(i * 37) % 160} cy={(i * 19) % 40} r={0.6} fill="#fff" opacity={0.8} />)}
          <rect y="70" width="160" height="30" fill="#e8f1ff" />
          {scene === 'cottage' ? (
            <g>
              <rect x="40" y="38" width="64" height="38" fill="#7b3f1d" />
              <polygon points="34,40 72,16 110,40" fill="#b23a48" />
              <rect x="86" y="18" width="8" height="14" fill="#5a3a2a" />
              <rect x="50" y="48" width="14" height="14" fill="#ffd166" />
              <rect x="76" y="52" width="14" height="24" fill="#3b2a20" />
              <polygon points="124,76 134,50 144,76" fill="#1b5e20" />
              <polygon points="120,84 134,60 148,84" fill="#2e7d32" />
              <circle cx="20" cy="72" r="7" fill="#fff" /><circle cx="20" cy="63" r="5" fill="#fff" />
            </g>
          ) : (
            <g>
              {[14, 48, 82, 116].map((x, i) => (
                <g key={x}>
                  <rect x={x} y="48" width="28" height="28" fill="#6d4c41" />
                  <polygon points={`${x - 3},48 ${x + 14},34 ${x + 31},48`} fill={['#c62828', '#2e7d32', '#1565c0', '#f9a825'][i]} />
                  <rect x={x + 3} y="56" width="22" height="8" fill="#ffd166" opacity="0.8" />
                </g>
              ))}
            </g>
          )}
        </svg>
        {hotspots.map((s) => (
          <button
            key={s.id}
            onClick={() => setId(s.id)}
            aria-label={s.label}
            aria-pressed={id === s.id}
            className="hotspot absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-xl text-black shadow-[0_0_18px_6px_rgba(255,220,120,.7)]"
            style={{ left: `${s.x}%`, top: `${s.y}%` }}
          >
            {s.emoji}
          </button>
        ))}
      </div>
      <p className="glass mx-auto mt-4 max-w-xl p-4 text-center" role="status">
        {h ? <><strong>{h.emoji} {h.label}:</strong> {h.text}</> : '✨ Tap a glowing spot to discover something.'}
      </p>
    </div>
  )
}

export function Finale() {
  const [burst, setBurst] = useState(0)
  useEffect(() => { const t = setTimeout(() => setBurst(1), 500); return () => clearTimeout(t) }, [])
  return (
    <div className="text-center">
      <motion.p initial={{ scale: 0 }} animate={{ scale: 1, rotate: [0, -6, 6, 0] }} transition={{ duration: 0.8 }} className="text-8xl" aria-hidden>🎅</motion.p>
      <h3 className="mt-3 font-display text-3xl text-amber-300">Merry Christmas from all of us at Kerv</h3>
      <p className="mx-auto mt-3 max-w-md text-lg">Thank you for sharing a few minutes of Christmas magic each day. We hope you have a restful, joyful break.</p>
      <p className="mx-auto mt-4 max-w-md rounded-xl bg-white/10 p-3 text-sm">🎄 Did you know? The earliest known record of Christmas celebrated on 25 December comes from Rome in 336 AD.</p>
      <button className="btn mt-5" onClick={() => setBurst((b) => b + 1)}>🎁 More magic!</button>
      <Burst trigger={burst} count={36} />
    </div>
  )
}

