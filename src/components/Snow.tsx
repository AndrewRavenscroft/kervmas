import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'

interface Flake {
  x: number
  y: number
  r: number
  s: number
  d: number
}

/** Canvas snowfall. Reduced motion renders a single static frame. */
export function Snow({ density = 90 }: { density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext?.('2d')
    if (!canvas || !ctx) return
    let w = 0
    let h = 0
    let raf = 0
    let flakes: Flake[] = []
    const resize = () => {
      w = canvas.width = window.innerWidth
      h = canvas.height = window.innerHeight
      const n = Math.round((density * w) / 1280) + 30
      flakes = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1 + Math.random() * 3,
        s: 0.4 + Math.random() * 1.2,
        d: Math.random() * Math.PI * 2,
      }))
    }
    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = 'rgba(255,255,255,0.85)'
      for (const f of flakes) {
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fill()
        if (!reduce) {
          f.y += f.s
          f.d += 0.01
          f.x += Math.sin(f.d) * 0.5
          if (f.y > h + 5) {
            f.y = -5
            f.x = Math.random() * w
          }
        }
      }
      if (!reduce) raf = requestAnimationFrame(draw)
    }
    resize()
    draw()
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [density, reduce])

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[5]" />
}

const BULBS = ['#ff4d4d', '#ffd166', '#4dd2ff', '#7dff9b', '#ff7ae0']

export function Lights() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-between overflow-hidden px-1">
      {Array.from({ length: 28 }, (_, i) => {
        const c = BULBS[i % BULBS.length]
        return (
          <span key={i} className="flex flex-col items-center" style={{ marginTop: i % 2 ? 6 : 0 }}>
            <span className="block h-2 w-1 rounded-sm bg-black/60" />
            <span
              className="bulb block h-3 w-2.5 rounded-full"
              style={{ background: c, boxShadow: `0 0 12px 3px ${c}`, animationDelay: `${(i % 7) * 0.35}s` }}
            />
          </span>
        )
      })}
    </div>
  )
}
