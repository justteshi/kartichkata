import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { HUNT, INITIALS, type Spot } from './content'
import { burst, ease } from './fx'
import { useLanguage } from './i18n'

// step 0 = not started, 1..HUNT.length = looking for HUNT[step-1], HUNT.length+1 = solved
const DONE = HUNT.length + 1
// Progress lives only in memory: reloading or replaying the card starts the hunt fresh.
const OLD_KEY = 'gabi-hunt-step'

type At = { clientX: number; clientY: number }
type Hunt = { step: number; solved: boolean; start: () => void; isActive: (s: Spot) => boolean; find: (s: Spot, at?: At) => void }
const Ctx = createContext<Hunt | null>(null)
export const useHunt = () => useContext(Ctx)!

export function HuntProvider({ children }: { children: ReactNode }) {
  const [step, setStep] = useState(0)
  const [reveal, setReveal] = useState(false)
  const revealTimer = useRef<number | null>(null)
  useEffect(() => {
    // Earlier versions saved progress; clear any leftover so old visits don't resume.
    try { localStorage.removeItem(OLD_KEY) } catch { /* storage unavailable */ }
    return () => {
      if (revealTimer.current !== null) clearTimeout(revealTimer.current)
    }
  }, [])

  const isActive = (s: Spot) => step >= 1 && step < DONE && HUNT[step - 1].spot === s
  const find: Hunt['find'] = (s, at) => {
    if (!isActive(s)) return
    burst(at?.clientX ?? innerWidth / 2, at?.clientY ?? innerHeight / 2, 16)
    const next = step + 1
    setStep(next)
    if (next === DONE) revealTimer.current = window.setTimeout(() => setReveal(true), 700)
  }
  const value: Hunt = { step, solved: step === DONE, start: () => setStep(s => (s === 0 ? 1 : s)), isActive, find }

  return (
    <Ctx.Provider value={value}>
      {children}
      <Tracker step={step} />
      <RevealDialog open={reveal} onClose={() => setReveal(false)} />
    </Ctx.Provider>
  )
}

/**
 * The wax seal that marks the spot of the active clue. The same mark everywhere,
 * so once she has seen it she knows what to look for. Purely visual: the element
 * it sits on handles the tap.
 */
export function ClueMark({ show, style }: { show: boolean; style?: React.CSSProperties }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.span
          className="clue-mark"
          style={style}
          aria-hidden
          initial={{ scale: 0, rotate: -40 }}
          animate={{ scale: 1, rotate: 0 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 18 }}
        >
          <motion.i className="clue-ring" animate={{ scale: [1, 2.2], opacity: [0.55, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }} />
          ?
        </motion.span>
      )}
    </AnimatePresence>
  )
}

/** Fixed clue card at the bottom. Fades between clues; can be tucked into a small seal. */
function Tracker({ step }: { step: number }) {
  const { t, content: { HUNT } } = useLanguage()
  const [hidden, setHidden] = useState(false)
  useEffect(() => setHidden(false), [step])
  const show = step >= 1 && step < DONE
  return (
    <AnimatePresence mode="wait">
      {show && !hidden && (
        <motion.div
          key="card"
          className="tracker"
          role="status"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.5, ease }}
        >
          <div className="tracker-top">
            <span className="eyebrow">{t('clue', { n: step, total: HUNT.length })}</span>
            <span className="dots" aria-hidden>
              {HUNT.map((_, i) => <i key={i} className={i < step - 1 ? 'done' : i === step - 1 ? 'now' : ''} />)}
            </span>
            <button className="tracker-hide" onClick={() => setHidden(true)} aria-label={t('hideClue')}>{t('hide')}</button>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={step} className="tracker-clue" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
              {HUNT[step - 1].clue}
            </motion.p>
          </AnimatePresence>
          <p className="tracker-foot">{t('sealHint')} <span className="mini-seal">?</span></p>
        </motion.div>
      )}
      {show && hidden && (
        <motion.button
          key="seal"
          className="tracker-seal"
          onClick={() => setHidden(false)}
          aria-label={t('showClue', { n: step })}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        >
          {step}/{HUNT.length}
        </motion.button>
      )}
    </AnimatePresence>
  )
}

function RevealDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useLanguage()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.setAttribute('closedby', 'any')
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const closeFromBackdrop = (event: React.MouseEvent<HTMLDialogElement>) => {
    const dialog = event.currentTarget
    const bounds = dialog.getBoundingClientRect()
    const outside = event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom
    if (outside) dialog.close()
  }

  return (
    <dialog ref={ref} className="reveal-dialog" aria-labelledby="reveal-title" onClose={onClose} onClick={closeFromBackdrop}>
      <div className="reveal-card">
        <h2 id="reveal-title" className="reveal-title">{t('trailEnd')}</h2>
        <p className="reveal-lead">{t('author')}</p>
        <div className="initials" aria-label={INITIALS}>
          {[...INITIALS].map((c, i) => (
            <motion.span key={i} initial={{ opacity: 0, y: 30, rotate: -6 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 1.1, delay: 0.5 + i * 0.25, ease }}>
              {c}
            </motion.span>
          ))}
        </div>
        <form method="dialog">
          <button className="again" autoFocus>{t('back')}</button>
        </form>
      </div>
    </dialog>
  )
}
