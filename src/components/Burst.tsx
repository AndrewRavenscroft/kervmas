import { useEffect, useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'

const EMOJI = ['🎄', '⭐', '❄️', '🎁', '🔔', '✨', '🍬', '🎉']

/** One-shot celebration. Renders nothing for users who prefer reduced motion. */
export function Burst({ trigger, count = 28 }: { trigger: number; count?: number }) {
  const reduce = useReducedMotion()
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!trigger) return
    setVisible(true)
    const t = setTimeout(() => setVisible(false), 2200)
    return () => clearTimeout(t)
  }, [trigger])

  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        e: EMOJI[i % EMOJI.length],
        x: (Math.random() - 0.5) * 520,
        y: -(80 + Math.random() * 320),
        r: (Math.random() - 0.5) * 540,
        d: Math.random() * 0.25,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [trigger, count],
  )

  if (reduce || !visible) return null
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[70] flex items-end justify-center overflow-hidden pb-24">
      {particles.map((p) => (
        <motion.span
          key={`${trigger}-${p.id}`}
          className="absolute text-3xl"
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.4, rotate: 0 }}
          animate={{ x: p.x, y: [0, p.y, p.y + 260], opacity: [1, 1, 0], scale: 1, rotate: p.r }}
          transition={{ duration: 1.9, delay: p.d, ease: 'easeOut' }}
        >
          {p.e}
        </motion.span>
      ))}
    </div>
  )
}
