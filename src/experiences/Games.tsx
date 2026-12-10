import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { Check, RotateCcw, Lightbulb, X } from 'lucide-react'
import type { Movie, QuizQ, Riddle } from './types'

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

interface ChoiceItem {
  prompt: string
  options: string[]
  answer: number
  note: string
  big?: string
}

function ChoiceFlow({ items, doneLabel }: { items: ChoiceItem[]; doneLabel: string }) {
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [right, setRight] = useState(0)
  const done = i >= items.length

  if (done) {
    return (
      <div className="text-center" role="status">
        <p className="text-5xl">🎉</p>
        <p className="mt-3 font-display text-2xl">
          {doneLabel} {right} of {items.length}!
        </p>
        <p className="mt-1 opacity-80">Nobody is keeping score – this is just for fun.</p>
        <button className="btn mt-5" onClick={() => { setI(0); setPicked(null); setRight(0) }}>
          <RotateCcw size={16} aria-hidden /> Play again
        </button>
      </div>
    )
  }
  const it = items[i]
  const answered = picked !== null
  return (
    <div>
      <p className="text-sm opacity-70">Question {i + 1} of {items.length}</p>
      {it.big && <p className="my-3 text-center text-5xl tracking-widest" aria-label="Emoji clue">{it.big}</p>}
      <h3 className="my-3 font-display text-xl sm:text-2xl">{it.prompt}</h3>
      <div className="grid gap-2 sm:grid-cols-2">
        {it.options.map((o, idx) => {
          const state = !answered ? '' : idx === it.answer ? 'correct' : idx === picked ? 'wrong' : 'dim'
          return (
            <button
              key={o}
              disabled={answered}
              data-state={state}
              className="choice"
              onClick={() => {
                setPicked(idx)
                if (idx === it.answer) setRight((r) => r + 1)
              }}
            >
              {state === 'correct' && <Check size={16} aria-hidden />}
              {state === 'wrong' && <X size={16} aria-hidden />}
              {o}
            </button>
          )
        })}
      </div>
      {answered && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-xl bg-white/10 p-3" role="status">
          <p className="font-semibold">{picked === it.answer ? 'Ho ho hooray! ' : 'Not quite. '}</p>
          <p>{it.note}</p>
          <button className="btn mt-3" onClick={() => { setI(i + 1); setPicked(null) }}>
            {i + 1 === items.length ? 'Finish' : 'Next'}
          </button>
        </motion.div>
      )}
    </div>
  )
}

export function Quiz({ questions }: { questions: QuizQ[] }) {
  const items = useMemo(() => questions.map((q) => ({ prompt: q.q, options: q.options, answer: q.answer, note: q.why })), [questions])
  return <ChoiceFlow items={items} doneLabel="You knew" />
}

export function Movies({ movies }: { movies: Movie[] }) {
  const items = useMemo(
    () =>
      movies.map((m) => {
        const options = shuffle(m.options)
        return { prompt: 'Which festive film is this?', big: m.clue, options, answer: options.indexOf(m.title), note: `${m.title}. ${m.fun}` }
      }),
    [movies],
  )
  return <ChoiceFlow items={items} doneLabel="You guessed" />
}

export function Riddles({ riddles }: { riddles: Riddle[] }) {
  const [i, setI] = useState(0)
  const [hint, setHint] = useState(false)
  const [show, setShow] = useState(false)
  const r = riddles[i]
  const next = () => { setI((i + 1) % riddles.length); setHint(false); setShow(false) }
  return (
    <div className="text-center">
      <p className="text-sm opacity-70">Riddle {i + 1} of {riddles.length}</p>
      <div className="mx-auto my-4 max-w-md rounded-2xl border border-white/20 bg-white/10 p-6 font-display text-xl">{r.q}</div>
      {hint && <p className="mb-2 italic opacity-90" role="status">Hint: {r.hint}</p>}
      {show && (
        <motion.p initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mb-2 font-display text-2xl text-amber-300" role="status">
          ✨ {r.a} ✨
        </motion.p>
      )}
      <div className="flex flex-wrap justify-center gap-2">
        {!hint && !show && <button className="btn-ghost" onClick={() => setHint(true)}><Lightbulb size={16} aria-hidden /> Hint</button>}
        {!show && <button className="btn" onClick={() => setShow(true)}>Reveal answer</button>}
        <button className="btn-ghost" onClick={next}>Next riddle</button>
      </div>
    </div>
  )
}

export function Memory({ pairs }: { pairs: string[] }) {
  const make = () => shuffle([...pairs, ...pairs].map((e, id) => ({ id, e })))
  const [cards, setCards] = useState(make)
  const [flipped, setFlipped] = useState<number[]>([])
  const [matched, setMatched] = useState<Set<string>>(new Set())
  const lock = useRef(false)

  const flip = (idx: number) => {
    if (lock.current || flipped.includes(idx) || matched.has(cards[idx].e)) return
    const next = [...flipped, idx]
    setFlipped(next)
    if (next.length === 2) {
      lock.current = true
      const [a, b] = next
      if (cards[a].e === cards[b].e) {
        setMatched((m) => new Set(m).add(cards[a].e))
        setFlipped([])
        lock.current = false
      } else {
        setTimeout(() => { setFlipped([]); lock.current = false }, 800)
      }
    }
  }
  const won = matched.size === pairs.length
  return (
    <div className="text-center">
      <p className="mb-3" role="status">Pairs found: {matched.size} / {pairs.length}</p>
      <div className="mx-auto grid max-w-sm grid-cols-4 gap-2">
        {cards.map((c, idx) => {
          const open = flipped.includes(idx) || matched.has(c.e)
          return (
            <button
              key={c.id}
              onClick={() => flip(idx)}
              aria-label={open ? c.e : 'Hidden card'}
              className={`aspect-square rounded-xl border border-white/20 text-3xl transition-transform ${open ? 'bg-white/90' : 'bg-gradient-to-br from-red-600 to-red-900'}`}
            >
              {open ? c.e : '❄️'}
            </button>
          )
        })}
      </div>
      {won && (
        <div className="mt-4" role="status">
          <p className="font-display text-xl">🎉 All pairs found – lovely!</p>
          <button className="btn mt-2" onClick={() => { setCards(make()); setMatched(new Set()); setFlipped([]) }}>
            <RotateCcw size={16} aria-hidden /> Shuffle again
          </button>
        </div>
      )}
    </div>
  )
}

function scramble(word: string) {
  let s = word
  for (let n = 0; n < 10 && s === word; n++) s = shuffle(word.split('')).join('')
  return s
}

export function Scramble({ words }: { words: string[] }) {
  const [i, setI] = useState(0)
  const word = words[i]
  const letters = useMemo(() => scramble(word).split('').map((ch, id) => ({ ch, id })), [word])
  const [used, setUsed] = useState<number[]>([])
  const [hint, setHint] = useState(false)
  const answer = used.map((id) => letters.find((l) => l.id === id)!.ch).join('')
  const solved = answer === word

  const next = () => { setI((i + 1) % words.length); setUsed([]); setHint(false) }
  return (
    <div className="text-center">
      <p className="text-sm opacity-70">Word {i + 1} of {words.length}</p>
      <div className="my-4 flex min-h-14 flex-wrap justify-center gap-1.5" role="group" aria-live="polite" aria-label="Your answer">
        {word.split('').map((_, k) => (
          <span key={k} className={`grid h-11 w-9 place-items-center rounded-lg border-2 text-xl font-bold ${solved ? 'border-emerald-300 bg-emerald-500/30' : 'border-white/30 bg-white/5'}`}>
            {answer[k] ?? (hint && k === 0 ? <span className="opacity-50">{word[0]}</span> : '')}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {letters.map((l) => (
          <button key={l.id} disabled={used.includes(l.id) || solved} onClick={() => setUsed([...used, l.id])} className="tile" aria-label={`Letter ${l.ch}`}>
            {l.ch}
          </button>
        ))}
      </div>
      {solved && <p className="mt-4 font-display text-2xl text-amber-300" role="status">🎉 {word}!</p>}
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button className="btn-ghost" onClick={() => setUsed(used.slice(0, -1))} disabled={!used.length || solved}>Undo</button>
        <button className="btn-ghost" onClick={() => setUsed([])} disabled={!used.length || solved}>Clear</button>
        <button className="btn-ghost" onClick={() => setHint(true)} disabled={hint || solved}><Lightbulb size={16} aria-hidden /> Hint</button>
        <button className="btn" onClick={next}>{solved ? 'Next word' : 'Skip'}</button>
      </div>
    </div>
  )
}

const BULB_COLOURS = [
  { name: 'Red', c: '#ff4d4d' },
  { name: 'Green', c: '#4ade80' },
  { name: 'Gold', c: '#fcd34d' },
  { name: 'Blue', c: '#60a5fa' },
]

export function LightsGame({ fact }: { fact: string }) {
  const [seq, setSeq] = useState<number[]>([])
  const [phase, setPhase] = useState<'idle' | 'show' | 'input'>('idle')
  const [lit, setLit] = useState<number | null>(null)
  const [pos, setPos] = useState(0)
  const [msg, setMsg] = useState('Press start and watch the lights.')
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const play = (s: number[]) => {
    setPhase('show')
    setPos(0)
    setMsg('Watch carefully…')
    timers.current.forEach(clearTimeout)
    timers.current = []
    s.forEach((b, k) => {
      timers.current.push(window.setTimeout(() => setLit(b), 700 + k * 800))
      timers.current.push(window.setTimeout(() => setLit(null), 700 + k * 800 + 500))
    })
    timers.current.push(window.setTimeout(() => { setPhase('input'); setMsg('Your turn! Repeat the pattern.') }, 700 + s.length * 800))
  }
  const start = () => { const s = [Math.floor(Math.random() * 4)]; setSeq(s); play(s) }
  const press = (b: number) => {
    if (phase !== 'input') return
    setLit(b)
    setTimeout(() => setLit(null), 200)
    if (b !== seq[pos]) { setMsg('Oops – no problem, watch again.'); play(seq); return }
    if (pos + 1 === seq.length) {
      const s = [...seq, Math.floor(Math.random() * 4)]
      setSeq(s)
      setPhase('idle')
      setMsg(`Lovely! Pattern length ${seq.length}. Next one…`)
      timers.current.push(window.setTimeout(() => play(s), 900))
    } else setPos(pos + 1)
  }
  return (
    <div className="text-center">
      <p className="mb-4 min-h-6" role="status">{msg}</p>
      <div className="mx-auto grid max-w-xs grid-cols-2 gap-4">
        {BULB_COLOURS.map((b, k) => (
          <button
            key={b.name}
            onClick={() => press(k)}
            aria-label={`${b.name} light`}
            disabled={phase !== 'input'}
            className="aspect-square rounded-full border-4 border-white/30 transition-all duration-150 disabled:cursor-default"
            style={{ background: b.c, opacity: lit === k ? 1 : 0.35, boxShadow: lit === k ? `0 0 50px 14px ${b.c}` : 'none', transform: lit === k ? 'scale(1.08)' : 'scale(1)' }}
          />
        ))}
      </div>
      <button className="btn mt-5" onClick={start}>{seq.length ? 'Restart' : 'Start'}</button>
      <p className="mx-auto mt-5 max-w-md rounded-xl bg-white/10 p-3 text-sm">💡 {fact}</p>
    </div>
  )
}

