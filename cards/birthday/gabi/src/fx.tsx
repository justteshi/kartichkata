import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Petal } from './art'
import { useEntranceAnimation } from './StorySection'

export const ease = [0.22, 1, 0.36, 1] as const

/** Fire a petal burst at viewport coords from anywhere. */
export function burst(x: number, y: number, n = 8) {
  window.dispatchEvent(new CustomEvent('petal-burst', { detail: { x, y, n } }))
}

type Particle = { angle: number; distance: number; rotate: number }
type B = { id: number; x: number; y: number; particles: Particle[] }

export function Bursts() {
  const reducedMotion = useReducedMotion()
  const [items, setItems] = useState<B[]>([])
  useEffect(() => {
    if (reducedMotion) return
    let id = 0
    const timers = new Set<number>()
    const add = (x: number, y: number, n: number) => {
      const particles = Array.from({ length: Math.max(3, Math.round(n * 0.6)) }, (_, i) => ({
        angle: (i / n) * Math.PI * 2 + Math.random() * 0.6,
        distance: 50 + Math.random() * 60,
        rotate: (Math.random() - 0.5) * 300,
      }))
      const b = { id: ++id, x, y, particles }
      setItems(s => [...s, b])
      const timer = window.setTimeout(() => {
        setItems(s => s.filter(i => i !== b))
        timers.delete(timer)
      }, 1400)
      timers.add(timer)
    }
    const onBurst = (e: Event) => { const d = (e as CustomEvent).detail; add(d.x, d.y, d.n) }
    // a real tap on empty space scatters a few petals. 'click' (not pointerdown): it only fires
    // for a tap, never when a finger lands to start scrolling.
    const onTap = (e: MouseEvent) => {
      if (!(e.target as Element).closest('button, canvas, a, .sky')) add(e.clientX, e.clientY, 6)
    }
    window.addEventListener('petal-burst', onBurst)
    window.addEventListener('click', onTap)
    return () => {
      window.removeEventListener('petal-burst', onBurst)
      window.removeEventListener('click', onTap)
      timers.forEach(clearTimeout)
    }
  }, [reducedMotion])

  return (
    <div className="bursts" aria-hidden>
      {items.map(b => (
        <div key={b.id} className="burst" style={{ left: b.x, top: b.y }}>
          {b.particles.map((particle, i) => (
              <motion.div
                key={i}
                style={{ position: 'absolute', marginLeft: -8, marginTop: -9 }}
                initial={{ x: 0, y: 0, scale: 0.3, opacity: 1, rotate: 0 }}
                animate={{ x: Math.cos(particle.angle) * particle.distance, y: Math.sin(particle.angle) * particle.distance + 50, scale: 1, opacity: [1, 1, 0], rotate: particle.rotate }}
                transition={{ duration: 1.3, ease }}
              >
                <Petal size={16} tone={i} />
              </motion.div>
          ))}
        </div>
      ))}
    </div>
  )
}

/** Slow, sparse petals drifting down behind everything. Pure CSS animation = smooth. */
export function Petals({ count = 7 }: { count?: number }) {
  const petals = useMemo(
    () => Array.from({ length: count }, (_, i) => {
      const dur = 18 + Math.random() * 14
      return { left: Math.random() * 100, size: 11 + Math.random() * 10, dur, delay: -Math.random() * dur, sway: 3 + Math.random() * 3, tone: i, op: 0.22 + Math.random() * 0.2 }
    }),
    [count],
  )
  return (
    <div className="petals" aria-hidden>
      {petals.map((p, i) => (
        <div key={i} className="petal" style={{ left: `${p.left}%`, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s`, opacity: p.op }}>
          <span style={{ animationDuration: `${p.sway}s` }}><Petal size={p.size} tone={p.tone} /></span>
        </div>
      ))}
    </div>
  )
}

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const animate = useEntranceAnimation()
  return (
    <motion.div
      className={className}
      initial={animate ? { opacity: 0 } : false}
      animate={animate ? undefined : { opacity: 1 }}
      whileInView={animate ? { opacity: 1 } : undefined}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 1, delay, ease }}
    >
      {children}
    </motion.div>
  )
}
