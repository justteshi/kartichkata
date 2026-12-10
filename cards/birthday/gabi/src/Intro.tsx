import { useEffect, useRef, useState } from 'react'
import { animate, AnimatePresence, motion, useMotionValue, useTransform } from 'motion/react'
import { CANDLES } from './content'
import { useLanguage } from './i18n'
import { burst, ease } from './fx'

const enter = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -20 }, transition: { duration: 0.9, ease } }

// Envelope built like a real one: back panel, letter, three pocket flaps
// (left, right, bottom, each a different shade) and a top flap.
// Sequence: seal splits -> flap folds open -> letter rises -> envelope drops away.
// The flap folds in 2D (scaleY 1 -> -1) rather than a 3D rotateX: iOS Safari mishandles
// backface-visibility and z-order for 3D-rotated, clipped elements.
const fall = { y: 260, opacity: 0, rotate: 3, transition: { delay: 1.75, duration: 0.7, ease: [0.5, 0, 0.75, 0] } } as const

export function Envelope({ onDone }: { onDone: () => void }) {
  const { t, content: { NAME } } = useLanguage()
  const [open, setOpen] = useState(false)
  const advanceTimer = useRef<number | null>(null)
  useEffect(() => () => {
    if (advanceTimer.current !== null) clearTimeout(advanceTimer.current)
  }, [])
  // flap: 1 = closed over the pocket, -1 = folded up behind the letter
  const flap = useMotionValue(1)
  const flapZ = useTransform(flap, v => (v > 0 ? 5 : 0))
  const innerShown = useTransform(flap, v => (v < 0 ? 1 : 0))
  const shade = useTransform(flap, [-1, 0, 1], [0, 0.22, 0]) // darker while edge-on
  const breakSeal = (e: React.MouseEvent) => {
    if (open) return
    setOpen(true)
    burst(e.clientX, e.clientY, 10)
    animate(flap, -1, { duration: 0.75, delay: 0.25, ease: [0.6, 0, 0.3, 1] })
    advanceTimer.current = window.setTimeout(onDone, 3300)
  }
  const part = open ? fall : { y: 0, opacity: 1, rotate: 0 }
  return (
    <motion.main className="stage" {...enter}>
      <div>
        <motion.div animate={{ opacity: open ? 0 : 1 }} transition={{ duration: 0.5 }}>
          <span className="eyebrow">{t('envelopeFor')}</span>
          <h2><em>{NAME}</em></h2>
        </motion.div>
        <motion.div
          className="envelope"
          animate={{ y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <motion.div className="env-back" animate={part} />
          <motion.div
            className="env-card"
            animate={open ? { y: ['0%', '-62%', '-62%', '-8%'], scale: [1, 1, 1, 1.12] } : { y: '0%', scale: 1 }}
            transition={{ duration: 2.2, delay: 0.8, times: [0, 0.38, 0.45, 1], ease }}
          >
            <span>{t('envelopeBirthday')}</span>
            <i aria-hidden />
            {/* shadow from sitting in the pocket; gone once the letter is out */}
            <motion.b className="pocket-shade" aria-hidden animate={{ opacity: open ? 0 : 1 }} transition={{ delay: 1.6, duration: 0.6 }} />
          </motion.div>
          <motion.div className="env-pocket left" animate={part} />
          <motion.div className="env-pocket right" animate={part} />
          <motion.div className="env-pocket bottom" animate={part} />
          {/* outer wrapper falls with the envelope; inner one folds */}
          <motion.div className="env-flap" style={{ zIndex: flapZ }} animate={part}>
            <motion.div className="flap-fold" style={{ scaleY: flap }}>
              <div className="flap-out" />
              <motion.div className="flap-in" style={{ opacity: innerShown }} />
              <motion.div className="flap-shade" style={{ opacity: shade }} />
            </motion.div>
          </motion.div>
          {/* the seal: one button that splits into two halves when broken */}
          <motion.button className="seal" aria-label={t('breakSeal')} onClick={breakSeal} disabled={open}
            animate={{ scale: 1 }} transition={{ duration: 0.2 }}>
            {[0, 1].map(h => (
              <motion.span
                key={h}
                className={`seal-half ${h ? 'r' : 'l'}`}
                animate={open ? { x: h ? 26 : -26, y: 46, rotate: h ? 40 : -40, opacity: 0 } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
                transition={{ duration: 0.7, ease: [0.4, 0, 0.6, 1] }}
              >
                {NAME[0]}
              </motion.span>
            ))}
          </motion.button>
          <motion.div className="env-ground" animate={open ? { opacity: 0 } : { scaleX: [1, 0.92, 1], opacity: [0.5, 0.35, 0.5] }}
            transition={open ? { duration: 0.6, delay: 2 } : { duration: 4, repeat: Infinity, ease: 'easeInOut' }} />
        </motion.div>
        <motion.p className="hint" animate={{ opacity: open ? 0 : 1 }}>{t('openHint')}</motion.p>
      </div>
    </motion.main>
  )
}

const FLAME = 'M0 0 C-6 -5 -5 -14 0 -22 C5 -14 6 -5 0 0Z'

function Candle({ x, lit }: { x: number; lit: boolean }) {
  return (
    <g aria-hidden="true">
      <rect x={x - 14} y={18} width={28} height={78} fill="transparent" />
      <rect x={x - 4} y={60} width={8} height={36} rx={2} fill="#f6ecdd" />
      <path d={`M${x - 4} 68 l8 -4 M${x - 4} 78 l8 -4 M${x - 4} 88 l8 -4`} stroke="#e48aa4" strokeWidth="1.6" />
      <line x1={x} y1={60} x2={x} y2={54} stroke="#3a2d26" strokeWidth="1.2" />
      <AnimatePresence>
        {lit && (
          <motion.g key="flame" initial={false} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.2, y: -6 }} transition={{ duration: 0.35 }} style={{ originX: '50%', originY: '100%' }}>
            <circle cx={x} cy={44} r={14} fill="#ffd68a" opacity=".22" />
            {/* SVG transform on a wrapper: motion's CSS transform would override it on the path itself */}
            <g transform={`translate(${x} 55)`}>
              <motion.path
                d={FLAME}
                fill="url(#flame)"
                animate={{ scaleY: [1, 1.12, 0.94, 1.06, 1], scaleX: [1, 0.92, 1.05, 0.96, 1], rotate: [0, -3, 2, -1, 0] }}
                transition={{ duration: 1.4 + (x % 5) * 0.1, repeat: Infinity, ease: 'easeInOut' }}
                style={{ originX: '50%', originY: '100%' }}
              />
            </g>
          </motion.g>
        )}
      </AnimatePresence>
      {!lit && (
        <motion.path
          d={`M${x} 52 C${x - 5} 42 ${x + 5} 34 ${x} 24 C${x - 5} 14 ${x + 4} 6 ${x} -4`}
          stroke="#b5a89c"
          strokeWidth="1.4"
          fill="none"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0.8 }}
          animate={{ pathLength: 1, opacity: 0, y: -10 }}
          transition={{ duration: 1.8, ease: 'easeOut' }}
        />
      )}
    </g>
  )
}

function drips(x0: number, x1: number, y: number, depth: number) {
  let d = `M${x0} ${y}`
  const n = 9, w = (x1 - x0) / n
  // rounded U-shaped drips of varying depth
  for (let i = 0; i < n; i++) {
    const a = x0 + i * w, dd = depth * [1, 1.7, 0.6, 1.3, 0.8][i % 5]
    d += ` C${a} ${y + dd * 0.4} ${a + w * 0.12} ${y + dd} ${a + w * 0.5} ${y + dd}`
    d += ` C${a + w * 0.88} ${y + dd} ${a + w} ${y + dd * 0.4} ${a + w} ${y}`
  }
  return d + ` V${y - 8} H${x0}Z`
}

export function Cake({ onDone }: { onDone: () => void }) {
  const { t } = useLanguage()
  const xs = Array.from({ length: CANDLES }, (_, i) => 150 + (i - (CANDLES - 1) / 2) * 24)
  const [lit, setLit] = useState(() => xs.map(() => true))
  const left = lit.filter(Boolean).length

  const blow = (i: number) => (e: React.MouseEvent) => {
    setLit(prev => prev.map((l, k) => (k === i ? false : l)))
    burst(e.clientX, e.clientY, 4)
  }

  useEffect(() => {
    if (left > 0) return
    const a = setTimeout(() => burst(innerWidth / 2, innerHeight / 2, 18), 500)
    const b = setTimeout(onDone, 2000)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [left, onDone])

  return (
    <motion.main className="stage" {...enter}>
      <div>
        <span className="eyebrow">{t('first')}</span>
        <h2>{t('cakeBefore')}<em>{t('cakeEm')}</em></h2>
        <div className="cake-wrap">
          <svg viewBox="0 0 300 260" aria-label={t('cake')}>
            <defs>
              <linearGradient id="cake-vanilla" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#f3e1df" />
                <stop offset="1" stopColor="#ebd0d0" />
              </linearGradient>
              <linearGradient id="cake-rose" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#efd8df" />
                <stop offset="1" stopColor="#e5c4cf" />
              </linearGradient>
              <radialGradient id="flame" cx="0.5" cy="0.85" r="0.9">
                <stop offset="0" stopColor="#fff7d6" />
                <stop offset=".45" stopColor="#ffcf6b" />
                <stop offset="1" stopColor="#f08a3c" />
              </radialGradient>
            </defs>
            <ellipse cx="150" cy="238" rx="132" ry="12" fill="#e6d6c2" />
            <rect x="40" y="150" width="220" height="88" rx="10" fill="url(#cake-rose)" />
            <path d={drips(40, 260, 158, 16)} fill="#fbeef1" />
            <rect x="74" y="96" width="152" height="62" rx="8" fill="url(#cake-vanilla)" />
            <path d={drips(74, 226, 104, 12)} fill="#e48aa4" />
            {[70, 110, 150, 190, 230].map(x => <circle key={x} cx={x} cy={204} r="4" fill="#a63c60" opacity=".7" />)}
            {xs.map((x, i) => <Candle key={i} x={x} lit={lit[i]} />)}
          </svg>
          <div className="candle-buttons">
            {xs.map((x, i) => (
              <button
                key={x}
                type="button"
                className="candle-button"
                style={{ left: `${(x / 300) * 100}%` }}
                onClick={blow(i)}
                disabled={!lit[i]}
                aria-label={t('candle', { n: i + 1 })}
              />
            ))}
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.p key={left} className="hint" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3 }}>
            {left === CANDLES ? t('candleHint') : left ? t('remaining', { n: left }) : t('wishMade')}
          </motion.p>
        </AnimatePresence>
      </div>
    </motion.main>
  )
}
