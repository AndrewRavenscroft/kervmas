import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { adventConfig, type AdventConfig } from './config'
import { useAdvent } from './lib/useAdvent'
import { experiences, getExperience } from './experiences/content'
import { ExperienceModal } from './experiences'
import { Door } from './components/Door'
import { Snow, Lights } from './components/Snow'
import { Burst } from './components/Burst'
import { DevPanel } from './components/DevPanel'
import { initTeams } from './lib/teams'
import { Village } from './components/Village'

const fmt = (d: number) => `${d} December`

export default function App({ config = adventConfig }: { config?: AdventConfig }) {
  const adv = useAdvent(config)
  const [active, setActive] = useState<number | null>(null)
  const [hint, setHint] = useState('')
  const [burst, setBurst] = useState(0)
  const [lastFocus, setLastFocus] = useState<HTMLElement | null>(null)

  useEffect(() => { void initTeams() }, [])

  const open = (day: number) => {
    setLastFocus(document.activeElement as HTMLElement)
    adv.markOpened(day)
    setActive(day)
    setHint('')
  }
  const close = useCallback(() => {
    setActive(null)
    setTimeout(() => lastFocus?.focus(), 0)
  }, [lastFocus])

  const locked = (day: number) =>
    setHint(
      adv.stateOf(day) === 'catchup'
        ? 'Use “Unlock Previous Doors” above to open the days you missed.'
        : `Not yet! This door opens on ${fmt(day)}.`,
    )

  const exp = active ? getExperience(active) : undefined
  const countdown =
    adv.cfg.unlockMode === 'open' && adv.cfg.enableOpenCalendar
      ? 'All doors are open – enjoy!'
      : adv.latest === 0
        ? `The doors open on 1 December ${adv.cfg.eventYear}`
        : adv.daysLeft === 0
          ? '🎄 It’s Christmas Day!'
          : `${adv.daysLeft} ${adv.daysLeft === 1 ? 'sleep' : 'sleeps'} until Christmas`

  return (
    <div className="relative min-h-dvh overflow-x-hidden pb-24">
      <Snow />
      <div aria-hidden className="stars absolute inset-0" />
      <div aria-hidden className="moon" />
      <Lights />

      <main className="relative z-20 mx-auto max-w-6xl px-3 pt-14 sm:px-6">
        <header className="text-center">
          <p className="village-eyebrow">A little village full of Christmas magic</p>
          <motion.h1 initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="title font-display text-5xl font-bold sm:text-7xl">
            Kervmas
          </motion.h1>
          <p className="mt-1 text-lg tracking-wide text-amber-200 sm:text-2xl">25 Days of Christmas Magic ✨</p>
          <p className="mx-auto mt-3 inline-block rounded-full border border-white/20 bg-white/10 px-4 py-1.5 backdrop-blur" role="status">
            {countdown}
          </p>
        </header>

        {adv.showCatchUp && (
          <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass mx-auto mt-6 max-w-xl p-4 text-center" aria-label="Catch up">
            <p>Missed a few days? Don’t worry!<br />Catch up on all the Christmas magic you’ve missed!</p>
            <button className="btn mt-3" onClick={() => { adv.catchUp(); setBurst((b) => b + 1); setHint('') }}>
              🎁 Unlock Previous Doors
            </button>
          </motion.section>
        )}

        <p className="mt-4 min-h-6 text-center text-amber-100" role="status" aria-live="polite">{hint}</p>

        <section aria-label="Advent calendar doors" className="village mx-auto mt-2">
          <div className="village-intro"><span>✦</span> Explore the village and discover its doors <span>✦</span></div>
          <p className="village-instructions">The whole village is waiting for you. On a small screen, scroll sideways to explore.</p>
          <Village>
            {experiences.map((e) => (
              <Door key={e.day} day={e.day} state={adv.stateOf(e.day)} title={e.title} onOpen={open} onLocked={locked} />
            ))}
          </Village>
        </section>

        <footer className="mt-10 text-center text-sm opacity-70">
          No sign-in, no scores, no pressure. Your progress is saved only on this device.
        </footer>
      </main>

      <div aria-hidden className="hills" />
      <Burst trigger={burst} count={40} />

      <AnimatePresence>{exp && <ExperienceModal key={exp.day} exp={exp} onClose={close} />}</AnimatePresence>
      {import.meta.env.DEV && <DevPanel dev={adv.dev} setDev={adv.setDev} onReset={adv.resetProgress} />}
    </div>
  )
}
