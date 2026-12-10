import { useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import { X, ExternalLink } from 'lucide-react'
import type { Experience } from './types'
import { Quiz, Movies, Riddles, Memory, Scramble, LightsGame } from './Games'
import { Cracker, Jokes, Presents, FactDeck, Wildlife, World, Music, Timeline, SnowGlobe, Scene, Finale } from './Reveal'
import { Tree, Snowflake } from './Creative'

export function ExperienceBody({ exp }: { exp: Experience }) {
  const d = exp.data
  switch (d.kind) {
    case 'cracker': return <Cracker jokes={d.jokes} />
    case 'jokes': return <Jokes jokes={d.jokes} />
    case 'quiz': return <Quiz questions={d.questions} />
    case 'tree': return <Tree fact={d.fact} />
    case 'factdeck': return <FactDeck facts={d.facts} variant={d.variant} />
    case 'wildlife': return <Wildlife facts={d.facts} />
    case 'movies': return <Movies movies={d.movies} />
    case 'presents': return <Presents gifts={d.gifts} />
    case 'world': return <World countries={d.countries} />
    case 'snowflake': return <Snowflake fact={d.fact} />
    case 'music': return <Music tracks={d.tracks} />
    case 'riddles': return <Riddles riddles={d.riddles} />
    case 'memory': return <Memory pairs={d.pairs} />
    case 'snowglobe': return <SnowGlobe facts={d.facts} />
    case 'timeline': return <Timeline events={d.events} />
    case 'lights': return <LightsGame fact={d.fact} />
    case 'scramble': return <Scramble words={d.words} />
    case 'scene': return <Scene scene={d.scene} hotspots={d.hotspots} />
    case 'finale': return <Finale />
  }
}

export function ExperienceModal({ exp, onClose }: { exp: Experience; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onClose()
      if (e.key !== 'Tab' || !ref.current) return
      const f = ref.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input, summary, [tabindex]:not([tabindex="-1"])')
      if (!f.length) return
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [onClose])

  return (
    <motion.div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-2 backdrop-blur-sm sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="exp-title"
        data-testid="experience"
        initial={{ scale: 0.7, y: 40, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: 'spring', damping: 20, stiffness: 220 }}
        className="relative max-h-[94dvh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/25 p-5 text-white shadow-2xl sm:p-8"
        style={{ background: exp.background }}
      >
        <button ref={closeRef} onClick={onClose} aria-label="Close" className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/15 hover:bg-white/30">
          <X aria-hidden />
        </button>
        <header className="mb-5 pr-10">
          <p className="text-sm uppercase tracking-widest opacity-75">Day {exp.day}</p>
          <h2 id="exp-title" className="font-display text-3xl">{exp.emoji} {exp.title}</h2>
          <p className="opacity-85">{exp.tagline}</p>
        </header>
        <ExperienceBody exp={exp} />
        <details className="mt-6 text-sm opacity-80">
          <summary className="cursor-pointer">Sources</summary>
          <ul className="mt-2 space-y-1">
            {exp.sources.map((s) => (
              <li key={s.url || s.label}>
                {s.url ? (
                  <a className="inline-flex items-center gap-1 underline" href={s.url} target="_blank" rel="noreferrer noopener">
                    {s.label} <ExternalLink size={12} aria-hidden />
                  </a>
                ) : (
                  s.label
                )}
              </li>
            ))}
          </ul>
        </details>
      </motion.div>
    </motion.div>
  )
}
