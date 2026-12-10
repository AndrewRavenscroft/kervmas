import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Lock, Sparkles } from 'lucide-react'
import type { DoorState } from '../lib/unlock'

// Coordinates mark distinct features in the village illustration, not a calendar grid.
const LANDMARKS = [
  [24, 34], [85, 32], [14, 67], [68, 40], [33, 45],
  [77, 75], [57, 40], [20, 84], [96, 46], [27, 62],
  [41, 52], [74, 54], [7, 48], [65, 61], [36, 64],
  [95, 70], [44, 66], [87, 57], [58, 72], [31, 82],
  [9, 91], [55, 62], [84, 89], [68, 75], [49, 73],
]

interface Props {
  day: number
  state: DoorState
  title: string
  onOpen: (day: number) => void
  onLocked: (day: number) => void
}

export function Door({ day, state, title, onOpen, onLocked }: Props) {
  const reduce = useReducedMotion()
  const [opening, setOpening] = useState(false)
  const [shake, setShake] = useState(0)
  const locked = state === 'locked' || state === 'catchup'
  const [x, y] = LANDMARKS[day - 1]

  const click = () => {
    if (locked) {
      setShake((s) => s + 1)
      onLocked(day)
      return
    }
    if (opening) return
    if (reduce) return onOpen(day)
    setOpening(true)
    setTimeout(() => { onOpen(day); setOpening(false) }, 650)
  }

  const label =
    state === 'locked' ? `Door ${day}, locked` :
    state === 'catchup' ? `Door ${day}, locked until you catch up` :
    state === 'opened' ? `Door ${day}, opened. Open again: ${title}` :
    state === 'today' ? `Door ${day}, today's door. Open it` : `Door ${day}, available. Open it`

  return (
    <motion.button
      type="button"
      onClick={click}
      aria-label={label}
      data-state={state}
      data-testid={`door-${day}`}
      key={shake}
      animate={opening && !reduce ? { scale: [1, 1.3, 0.9, 1.15], rotate: [0, -8, 8, 0] } : shake && !reduce ? { x: [0, -6, 6, -4, 4, 0] } : {}}
      transition={{ duration: opening ? 0.6 : 0.3 }}
      whileHover={!reduce ? { scale: 1.12 } : {}}
      whileTap={!reduce ? { scale: 0.93 } : {}}
      style={{ left: `${x}%`, top: `${y}%` }}
      className={`village-marker marker-${state}`}
    >
      <span className="marker-number">{day}</span>
      {locked && <Lock size={10} aria-hidden="true" />}
      {state === 'today' && <Sparkles size={11} aria-hidden="true" />}
      {state === 'opened' && <span className="marker-check" aria-hidden="true">✓</span>}
    </motion.button>
  )
}
