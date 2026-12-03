import { useId } from 'react'
import { motion, useTransform, type MotionValue } from 'motion/react'
import { useLanguage } from './i18n'

// Ruffled, cupped petal pointing up from (0,0)
const PETAL = 'M0 0 C-21 -3 -27 -28 -17 -44 C-12 -51 -6 -47 0 -51 C6 -47 12 -51 17 -44 C27 -28 21 -3 0 0Z'

export function Petal({ size = 18, tone = 0 }: { size?: number; tone?: number }) {
  const fills = ['#f5cdd7', '#eeb0c1', '#f9dfe5']
  return (
    <svg width={size} height={size * 1.15} viewBox="-24 -52 48 56" aria-hidden>
      <path d={PETAL} fill={fills[tone % 3]} stroke="#d98aa1" strokeWidth=".8" />
    </svg>
  )
}

// Rings from the outside in. A real peony opens from the outside: the guard petals
// unfurl first and the ruffled centre last, so the outer ring gets the earliest window.
const RINGS = [
  // count, distance from centre, petal scale, gradient [tip, base], rotation offset, bloom window
  { n: 8, d: 24, s: 1.3, c: ['#f9dbe3', '#df8aa5'], r: 0, w: [0.0, 0.55] },
  { n: 10, d: 17, s: 1.08, c: ['#f6cdd8', '#d6789a'], r: 18, w: [0.12, 0.66] },
  { n: 9, d: 11, s: 0.88, c: ['#f4c2cf', '#cb668b'], r: 6, w: [0.24, 0.78] },
  { n: 8, d: 6, s: 0.7, c: ['#f1b8c8', '#bf567e'], r: 28, w: [0.36, 0.9] },
  { n: 7, d: 3, s: 0.52, c: ['#eeaec0', '#b14b73'], r: 12, w: [0.46, 0.98] },
  { n: 5, d: 1, s: 0.36, c: ['#e9a2b7', '#9e3d64'], r: 40, w: [0.52, 1] },
] as const

const BUD = 3 // rings from this index inwards form the closed bud you see at the start

function BloomPetal({ ring, i, k, progress, fill }: { ring: (typeof RINGS)[number]; i: number; k: number; progress: MotionValue<number>; fill: string }) {
  // each petal in a ring starts a little after the previous one: a wave around the flower
  const lag = (k / ring.n) * 0.1
  const w: [number, number] = [ring.w[0] + lag, Math.min(1, ring.w[1] + lag)]
  const bud = i >= BUD
  const scaleY = useTransform(progress, w, [bud ? 0.55 : 0.1, 1])
  const scaleX = useTransform(progress, w, [bud ? 0.7 : 0.45, 1])
  const opacity = useTransform(progress, [w[0], w[0] + 0.06], [bud ? 1 : 0, 1])
  // folded petals sit tight in the middle (the bud) and travel out as they open
  const y = useTransform(progress, w, [-ring.d * 0.1, -ring.d])
  return (
    <g transform={`rotate(${(360 / ring.n) * k + ring.r})`}>
      <motion.g style={{ y }}>
        <g transform={`scale(${ring.s})`}>
          <motion.path d={PETAL} fill={fill} stroke="#a8466c" strokeOpacity=".3" strokeWidth=".5" style={{ scaleX, scaleY, opacity, transformBox: 'fill-box', originX: '50%', originY: '100%' }} />
        </g>
      </motion.g>
    </g>
  )
}

function Ring({ ring, i, progress, gid }: { ring: (typeof RINGS)[number]; i: number; progress: MotionValue<number>; gid: string }) {
  // the whole ring untwists slightly as it opens
  const rotate = useTransform(progress, [...ring.w], [-28 + i * 3, 0])
  return (
    <motion.g style={{ rotate }}>
      {Array.from({ length: ring.n }, (_, k) => <BloomPetal key={k} ring={ring} i={i} k={k} progress={progress} fill={`url(#${gid}-${i})`} />)}
    </motion.g>
  )
}

export function Peony({ progress, foliage = true }: { progress: MotionValue<number>; foliage?: boolean }) {
  const { t } = useLanguage()
  const gid = useId().replace(/:/g, '')
  const leaf = useTransform(progress, [0, 0.5], [0.75, 1])
  // green sepals hug the bud, then fold back and fade as the petals take over
  const sepal = useTransform(progress, [0, 0.35], [1, 0])
  const sepalScale = useTransform(progress, [0, 0.35], [1, 0.6])
  return (
    <svg viewBox="-120 -120 240 240" aria-label={t('bloomingPeony')}>
      <defs>
        {RINGS.map((r, i) => (
          <radialGradient key={i} id={`${gid}-${i}`} cx="0.5" cy="1" r="1.1">
            <stop offset="0" stopColor={r.c[1]} />
            <stop offset=".75" stopColor={r.c[0]} />
          </radialGradient>
        ))}
      </defs>
      {foliage && <motion.g style={{ scale: leaf, originX: 0.5, originY: 0 }}>
        <path d="M0 30 C-40 30 -90 50 -108 92 C-70 96 -30 76 0 30Z" fill="#6f8c66" />
        <path d="M0 30 C-40 50 -78 72 -100 88" stroke="#56704f" strokeWidth="1.2" fill="none" />
        <path d="M0 30 C40 34 88 58 104 98 C64 98 26 74 0 30Z" fill="#5f7a57" />
        <path d="M0 30 C40 52 76 76 96 94" stroke="#4b6345" strokeWidth="1.2" fill="none" />
      </motion.g>}
      {/* once open, the flower breathes very slightly */}
      <motion.g animate={{ scale: [1, 1.018, 1], rotate: [0, 0.8, 0] }} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}>
        <motion.g style={{ opacity: sepal, scale: sepalScale }}>
          {[0, 120, 240].map(a => (
            <path key={a} d="M0 0 C-12 -6 -14 -24 0 -36 C14 -24 12 -6 0 0Z" fill="#6f8c66" transform={`rotate(${a + 60}) translate(0 -4)`} />
          ))}
        </motion.g>
        {RINGS.map((r, i) => <Ring key={i} ring={r} i={i} progress={progress} gid={gid} />)}
      </motion.g>
    </svg>
  )
}

/* ---------- line icons ---------- */
const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export function Icon({ name }: { name: 'mountain' | 'cat' | 'wand' | 'peony' | 'book' }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden>
      {name === 'mountain' && <g {...stroke}><path d="M3 33 L15 13 L22 24 L27 17 L37 33Z" /><path d="M12 18 L15 21 L18 18" /><circle cx="31" cy="9" r="3" /></g>}
      {name === 'cat' && <g {...stroke}><path d="M11 34 C9 24 12 18 20 18 C28 18 31 24 29 34Z" /><path d="M13 19 L12 9 L17 14 M27 19 L28 9 L23 14" /><path d="M29 32 C35 31 36 25 33 22" /></g>}
      {name === 'wand' && <g {...stroke}><path d="M8 33 L26 15" /><path d="M29 5 V10 M29 16 V21 M21 13 H26 M32 13 H37" /><path d="M33 26 V29 M31.5 27.5 H34.5" /></g>}
      {name === 'book' && <g {...stroke}><path d="M20 11 C15 8 9 8 5 9 V32 C9 31 15 31 20 34 C25 31 31 31 35 32 V9 C31 8 25 8 20 11Z" /><path d="M20 11 V34" /><path d="M9 15 C12 14.5 15 15 17 16 M9 20 C12 19.5 15 20 17 21 M23 16 C25 15 28 14.5 31 15" /></g>}
      {name === 'peony' && <g {...stroke}><circle cx="20" cy="17" r="4" /><path d="M20 9 C13 6 8 12 11 17 C6 20 9 28 15 25 C17 30 23 30 25 25 C31 28 34 20 29 17 C32 12 27 6 20 9Z" /><path d="M20 26 V36 M20 31 C16 29 13 30 12 32" /></g>}
    </svg>
  )
}

export function Sparkle({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-10 -10 20 20" aria-hidden>
      <path d="M0 -10 C1 -2 2 -1 10 0 C2 1 1 2 0 10 C-1 2 -2 1 -10 0 C-2 -1 -1 -2 0 -10Z" fill="currentColor" />
    </svg>
  )
}
