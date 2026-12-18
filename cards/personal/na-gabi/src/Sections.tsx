import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { animate, AnimatePresence, motion, motionValue, useInView, useIsPresent, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from 'motion/react'
import { INITIALS } from './content'
import { useLanguage } from './i18n'
import type { Translation } from './locales/en'
import { ClueMark, useHunt } from './hunt'
import { Peony, Sparkle } from './art'
import { burst, ease, Reveal } from './fx'
import { MessageSlot, StorySection } from './StorySection'


/* ---------- hero ---------- */
const HERO_ENTRANCE_DELAY = 0.2
// letters animate one by one, but each word stays unbreakable so lines never split mid-word
function Letters({ text, delay }: { text: string; delay: number }) {
  const reducedMotion = useReducedMotion()
  let n = 0
  return (
    <>
      {text.split(' ').map((word, w) => (
        <Fragment key={w}>
        {w > 0 && ' '}
        <span className="word">
          {[...word].map(c => {
            const i = n++
            return (
              <motion.span
                key={i}
                className="char"
                initial={reducedMotion ? false : { opacity: 0, y: '0.4em', filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 1, delay: delay + i * 0.05, ease }}
              >
                {c}
              </motion.span>
            )
          })}
        </span>
        </Fragment>
      ))}
    </>
  )
}

const WORD_STAGGER = 0.06
const WORD_DURATION = 0.5

function FadingWords({ words, delay, onComplete }: {
  words: string[]
  delay: number
  onComplete?: () => void
}) {
  const reducedMotion = useReducedMotion()
  if (reducedMotion) return <>{words.join(' ')}</>

  return (
    <>
      <span className="sr-only">{words.join(' ')}</span>
      <span aria-hidden="true">
        {words.map((word, index) => (
          <Fragment key={index}>
            {index > 0 && ' '}
            <motion.span
              className="word"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: WORD_DURATION, delay: delay + index * WORD_STAGGER, ease }}
              onAnimationComplete={index === words.length - 1 ? onComplete : undefined}
            >
              {word}
            </motion.span>
          </Fragment>
        ))}
      </span>
    </>
  )
}

function DedicationCard() {
  const { t, content: { NAME, LETTER } } = useLanguage()
  const reducedMotion = useReducedMotion()
  const [animatedSignatureSrc, setAnimatedSignatureSrc] = useState<string>()
  const signatureSrc = reducedMotion
    ? `${import.meta.env.BASE_URL}images/letter-signature.png`
    : animatedSignatureSrc
  let paragraphDelay = 0.6
  const startSignature = () => {
    if (reducedMotion) return

    // Give each reveal a fresh image so a completed GIF can't be reused.
    setAnimatedSignatureSrc(`${import.meta.env.BASE_URL}images/letter-signature.gif?play=${Date.now()}`)
  }

  return (
    <div className="dedication-card">
      <h1 aria-label={`${t('dedication')} ${NAME}`}>
        <Letters text={t('dedication')} delay={HERO_ENTRANCE_DELAY} />
        {' '}
        <span className="name"><Letters text={NAME} delay={1.0} /></span>
      </h1>
      <div className="notebook-writing">
        {LETTER.map((paragraph, index) => {
          const words = paragraph.split(/\s+/)
          const delay = paragraphDelay
          paragraphDelay += words.length * WORD_STAGGER
          return (
            <p className="dedication-message" key={index}>
              <FadingWords words={words} delay={delay} onComplete={index === LETTER.length - 1 ? startSignature : undefined} />
            </p>
          )
        })}
        <div className="dedication-signature">
          {signatureSrc && <img src={signatureSrc} alt="" width={768} height={506} />}
        </div>
      </div>
    </div>
  )
}

export function Hero() {
  const { locale } = useLanguage()
  return (
    <StorySection id="birthday" className="hero" center>
      <Bouquet />
      <DedicationCard key={locale} />
    </StorySection>
  )
}

/* ---------- peonies: stems, flower reveal, then bloom; tap to ruffle ---------- */
const STEM_DURATION = 1.6
const STEM_STAGGER = 0.18
// Let buds emerge during the stems' last gentle bend.
const FLOWER_REVEAL_DELAY = HERO_ENTRANCE_DELAY + STEM_DURATION + 2 * STEM_STAGGER - 1
const FLOWER_REVEAL_DURATION = 1
function Flower({ started, delay, className, tilt, clue }: { started: boolean; delay: number; className: string; tilt: number; clue?: boolean }) {
  const { t } = useLanguage()
  const hunt = useHunt()
  const reducedMotion = useReducedMotion()
  const p = useMotionValue(reducedMotion ? 1 : 0)
  useEffect(() => {
    if (reducedMotion) { p.set(1); return }
    if (!started) return
    const c = animate(p, 1, {
      duration: 3.8,
      delay: FLOWER_REVEAL_DELAY + FLOWER_REVEAL_DURATION * 0.75 + delay,
      ease: [0.45, 0, 0.2, 1],
    })
    return () => c.stop()
  }, [started, reducedMotion, delay, p])
  const ruffle = (e: React.MouseEvent) => {
    animate(p, [1, 0.8, 1], { duration: 1.1, ease: 'easeInOut' })
    burst(e.clientX, e.clientY, 8)
    if (clue) hunt.find('peony', e)
  }
  return (
    <motion.button
      className={`flower ${className}`} style={{ rotate: tilt }}
      onClick={ruffle} whileHover={{ scale: 1.03 }} aria-label={t(clue ? 'largestPeony' : 'peony')}>
      <motion.span
        style={{ display: 'block', transformOrigin: '50% 60%' }}
        initial={reducedMotion ? false : { opacity: 0, scale: 0.78, y: 7 }}
        animate={reducedMotion || started ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.78, y: 7 }}
        transition={{
          duration: reducedMotion ? 0 : FLOWER_REVEAL_DURATION,
          delay: reducedMotion ? 0 : FLOWER_REVEAL_DELAY + delay,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        <Peony progress={p} foliage={false} />
      </motion.span>
      {clue && <ClueMark show={hunt?.isActive('peony') ?? false} style={{ top: '14%', right: '16%' }} />}
    </motion.button>
  )
}

export function Bloom() {
  const { t } = useLanguage()
  return (
    <StorySection id="peonies" center>
      <Reveal>
        <span className="eyebrow">{t('flowerEyebrow')}</span>
        <h2>{t('flowerBefore')}<em>{t('flowerEm')}</em></h2>
        <p className="lede">{t('flowerText')}</p>
      </Reveal>
      <Bouquet clues />
      <p className="hint">{t('flowerHint')}</p>
    </StorySection>
  )
}

function Bouquet({ clues = false }: { clues?: boolean }) {
  const reducedMotion = useReducedMotion()
  // Mount-time animations share the heading's entrance delay.
  const started = true
  return (
      <div className="bouquet">
        <svg
          className="bouquet-stems" viewBox="0 0 520 400"
          preserveAspectRatio="none" aria-hidden="true"
        >
          {/* Each uninterrupted stroke starts at the paper edge. The gentle
              curve changes keep the root and flower attachment fixed. */}
          {[
            {
              color: '#4f6c43', width: 7,
              curves: [
                'M246 400 C222 324 190 235 169 133',
                'M246 400 C260 320 145 233 169 133',
                'M246 400 C238 325 154 235 169 133',
              ],
            },
            {
              color: '#59774a', width: 6,
              curves: [
                'M274 400 C302 323 330 239 350 144',
                'M274 400 C258 322 390 235 350 144',
                'M274 400 C282 323 371 239 350 144',
              ],
            },
            {
              color: '#66834f', width: 7.5,
              curves: [
                'M262 400 C249 341 270 284 260 231',
                'M262 400 C282 342 239 284 260 231',
                'M262 400 C269 342 249 284 260 231',
              ],
            },
          ].map((stem, index) => (
            <motion.g
              key={stem.color} fill="none" strokeLinecap="round"
              initial={reducedMotion ? false : 'hidden'}
              animate={reducedMotion || started ? 'visible' : 'hidden'}
            >
              {[{ color: stem.color, width: stem.width }, { color: '#afbd83', width: 1.5 }].map((stroke, layer) => (
                <motion.path
                  key={layer}
                  d={stem.curves[2]}
                  stroke={stroke.color} strokeWidth={stroke.width}
                  opacity={layer ? 0.65 : 1}
                  variants={{
                    hidden: { pathLength: 0, d: stem.curves[0] },
                    visible: { pathLength: 1, d: reducedMotion ? stem.curves[2] : stem.curves },
                  }}
                  transition={{
                    duration: reducedMotion ? 0 : STEM_DURATION,
                    delay: reducedMotion ? 0 : HERO_ENTRANCE_DELAY + index * STEM_STAGGER,
                    ease: 'linear',
                    d: { duration: reducedMotion ? 0 : STEM_DURATION, delay: reducedMotion ? 0 : HERO_ENTRANCE_DELAY + index * STEM_STAGGER, ease: 'easeInOut' },
                  }}
                />
              ))}
            </motion.g>
          ))}
        </svg>
        <Flower started={started} delay={0.2} className="flower-back-left" tilt={-18} />
        <Flower started={started} delay={0.4} className="flower-back-right" tilt={14} />
        <Flower started={started} delay={0} className="flower-center" tilt={-4} clue={clues} />
      </div>
  )
}

/* ---------- bookshelf ---------- */
export function Shelf() {
  const { t, content: { BOOKS } } = useLanguage()
  const hunt = useHunt()
  const [open, setOpen] = useState<number | null>(null)
  const book = open === null ? null : BOOKS[open]
  return (
    <StorySection id="bookshelf" center>
      <Reveal>
        <span className="eyebrow">{t('reader')}</span>
        <h2>{t('booksBefore')}<em>{t('booksEm')}</em></h2>
        <p className="lede">{t('booksHint')}</p>
      </Reveal>
      <Reveal delay={0.1}>
        <div className="shelf">
          <div className="books">
            {BOOKS.map((b, i) => (
              <motion.button
                key={i}
                className="spine"
                style={{ height: b.height, backgroundColor: b.color, rotate: i === BOOKS.length - 1 ? 7 : 0 }}
                animate={{ y: open === i ? -34 : 0 }}
                whileHover={{ y: open === i ? -34 : -8 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                onClick={e => { setOpen(o => (o === i ? null : i)); if (open !== i) burst(e.clientX, e.clientY, 5); if (i === 4) hunt.find('book', e) }}
                aria-pressed={open === i}
              >
                <span className="title">{b.title}</span>
                {i === 4 && <ClueMark show={hunt.isActive('book')} style={{ top: -26, left: '50%', marginLeft: -17 }} />}
              </motion.button>
            ))}
          </div>
          <div className="board" />
        </div>
      </Reveal>
      <MessageSlot className="book-note" active={book?.title ?? null} messages={BOOKS.map(b => ({
        id: b.title, content: <><h3>{b.title}</h3><p>{b.note}</p></>,
      }))} />
    </StorySection>
  )
}

/* ---------- mountain hike ---------- */
export function Hike() {
  const { t } = useLanguage()
  const hunt = useHunt()
  const ref = useRef<HTMLDivElement>(null)
  const trail = useRef<SVGPathElement>(null)
  const [top, setTop] = useState(false)
  const p = useMotionValue(0)
  const inView = useInView(ref, { once: true, amount: 'some' })
  useEffect(() => {
    if (!inView) return
    const c = animate(p, 1, { duration: 3.4, delay: 0.3, ease: [0.45, 0, 0.25, 1] })
    return () => c.stop()
  }, [inView, p])
  const pt = (v: number) => { const t = trail.current; return t ? t.getPointAtLength(v * t.getTotalLength()) : { x: 30, y: 232 } }
  const cx = useTransform(p, v => pt(v).x)
  const cy = useTransform(p, v => pt(v).y)
  const reached = useRef(false)
  useMotionValueEvent(p, 'change', v => {
    if (v > 0.985 && !reached.current) {
      reached.current = true
      setTop(true)
      const r = trail.current?.getBoundingClientRect()
      if (r) burst(r.left + r.width * 0.95, r.top, 14)
    }
  })
  return (
    <StorySection id="mountain" className="hike" center>
      <Reveal><span className="eyebrow">{t('hiker')}</span><h2>{t('hikeBefore')}<em>{t('hikeEm')}</em></h2></Reveal>
      <div className="hike-art" ref={ref}>
      <svg viewBox="0 0 400 240" aria-label={t('trail')}>
        <defs>
          <linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f1ddd0" />
            <stop offset="1" stopColor="#f8efe5" />
          </linearGradient>
        </defs>
        <rect width="400" height="240" fill="url(#dawn)" />
        <circle cx="306" cy="74" r="26" fill="#f0c486" opacity=".75" />
        <path d="M0 240 V150 L60 108 L118 150 L190 96 L262 146 L330 100 L400 138 V240Z" fill="#d8c5cf" />
        <path d="M0 240 V182 L70 146 L130 172 L210 128 L300 168 L400 150 V240Z" fill="#b6c3a9" opacity=".9" />
        <path d="M0 240 V206 L110 140 L200 46 L292 130 L400 196 V240Z" fill="#7f9877" />
        <path d="M200 46 L178 70 L190 66 L200 76 L211 66 L223 70Z" fill="#fbf6ef" />
        <path ref={trail} d="M30 232 C90 220 100 196 140 186 S180 160 158 132 S190 100 200 50" fill="none" stroke="#fbf6ef" strokeOpacity=".6" strokeWidth="1.6" strokeDasharray="2 5" strokeLinecap="round" />
        <motion.path d="M30 232 C90 220 100 196 140 186 S180 160 158 132 S190 100 200 50" fill="none" stroke="#fbf6ef" strokeWidth="2.2" strokeLinecap="round" style={{ pathLength: p }} />
        <line x1="200" y1="47" x2="200" y2="22" stroke="#3a2d26" strokeWidth="1.4" />
        <motion.path d="M200 22 L218 27 L200 33Z" fill="#a63c60" initial={{ scaleX: 0 }} animate={{ scaleX: top ? 1 : 0 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }} style={{ originX: 0 }} />
        <motion.circle cx={cx} cy={cy} r={6} fill="none" stroke="#a63c60" animate={{ r: [6, 15], opacity: [0.6, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }} />
        <motion.circle cx={cx} cy={cy} r={5} fill="#a63c60" stroke="#fbf6ef" strokeWidth="2" />
      </svg>
      {/* the flag is a clue spot once she reaches the summit */}
      <button className="flag-hit" aria-label={t('flag')} onClick={e => hunt.find('summit', e)}
        style={{ pointerEvents: top && hunt.isActive('summit') ? 'auto' : 'none' }}>
        <ClueMark show={top && hunt.isActive('summit')} style={{ left: 8, top: -6 }} />
      </button>
      </div>
      <MessageSlot className="hike-caption" active={top ? 'summit' : 'climbing'} messages={[
        { id: 'climbing', content: <p>{t('climbing')}</p> },
        { id: 'summit', content: <p>{t('summit')}</p> },
      ]} />
    </StorySection>
  )
}

/* ---------- wishes: a never-ending stack of photo postcards ---------- */
const wishImage = (file: string) => `./images/wishes/${file}`
const wishCardMotion = {
  enter: (direction: number) => ({ x: direction * 56, rotate: direction * 1.5, scale: 0.985, opacity: 0 }),
  center: {
    x: 0, rotate: 0, scale: 1, opacity: 1,
    transition: { type: 'spring' as const, stiffness: 300, damping: 30, mass: 0.8 },
  },
  exit: (direction: number) => ({
    x: direction * -160, rotate: direction * -5, scale: 0.97, opacity: 0,
    transition: { duration: 0.28, ease: [0.4, 0, 1, 1] },
  }),
}

function WishCard({ wish, direction, onMove }: { wish: Translation['WISHES'][number]; direction: number; onMove: (step: number, focus?: boolean) => void }) {
  const { t } = useLanguage()
  const reducedMotion = useReducedMotion()
  const present = useIsPresent()
  const gone = useRef(false)
  const leave = (step: number) => {
    if (gone.current) return
    gone.current = true
    onMove(step)
  }
  return (
    <motion.div
      className="wish-card"
      custom={direction}
      variants={wishCardMotion}
      initial={reducedMotion ? false : 'enter'}
      animate="center"
      exit={reducedMotion ? { opacity: 0 } : 'exit'}
      drag="x"
      dragMomentum={false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.55}
      onDragEnd={(_, info) => {
        const direction = Math.sign(info.offset.x || info.velocity.x)
        if (Math.abs(info.offset.x) > 70 || Math.abs(info.velocity.x) > 600) leave(-direction)
      }}
      tabIndex={present ? 0 : -1}
      role="group"
      aria-hidden={!present}
      aria-roledescription={t('slide')}
      aria-label={t('wishLabel', { title: wish.title })}
      onKeyDown={e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault()
          if (!gone.current) {
            gone.current = true
            onMove(e.key === 'ArrowRight' ? 1 : -1, true)
          }
        }
      }}
    >
      <div className="wish-photo">
        <img src={wishImage(wish.image)} alt={wish.alt} loading="lazy" draggable={false} width="900" height="1050" />
      </div>
      <div className="wish-caption"><h3>{wish.title}</h3><p>{wish.text}</p></div>
    </motion.div>
  )
}

export function Wishes() {
  const { t, content: { WISHES } } = useLanguage()
  const [{ index, turn, direction }, setDeck] = useState({ index: 0, turn: 0, direction: -1 })
  const ref = useRef<HTMLDivElement>(null)
  const restoreFocus = useRef(false)
  const move = (step: number, focus = false) => {
    if (!step) return
    restoreFocus.current = focus
    setDeck(deck => ({
      index: (deck.index + step + WISHES.length) % WISHES.length,
      turn: deck.turn + 1, direction: Math.sign(step),
    }))
  }
  // Cache all five local photos when this chapter approaches the viewport.
  useEffect(() => {
    if (!restoreFocus.current) return
    ref.current?.querySelector<HTMLElement>('.wish-card[aria-hidden="false"]')?.focus({ preventScroll: true })
    restoreFocus.current = false
  }, [turn])
  const near = useInView(ref, { once: true, margin: '400px' })
  useEffect(() => {
    if (!near) return
    WISHES.forEach(wish => { const image = new Image(); image.src = wishImage(wish.image) })
  }, [near, WISHES])
  const wish = WISHES[index]
  return (
    <StorySection id="wishes" center>
      <Reveal><span className="eyebrow">{t('wishesEyebrow', { n: WISHES.length })}</span><h2>{t('wishesBefore')}<em>{t('wishesEm')}</em></h2><p className="lede">{t('wishesText')}</p></Reveal>
      <div className="deck" ref={ref} role="region" aria-roledescription={t('carousel')} aria-label={t('wishesLabel')}>
        <div className="wish-backing wish-backing-far" aria-hidden />
        <div className="wish-backing wish-backing-near" aria-hidden />
        <AnimatePresence custom={direction} initial={false}>
          <WishCard key={turn} wish={wish} direction={direction} onMove={move} />
        </AnimatePresence>
      </div>
      <div className="wish-controls">
        <button className="wish-arrow" onClick={() => move(-1)} aria-label={t('previous')}>←</button>
        <div className="wish-dots" role="group" aria-label={t('choose')}>
          {WISHES.map((w, i) => <button key={w.image} onClick={() => move(i - index)} aria-label={t('showWish', { title: w.title })} aria-current={i === index ? 'true' : undefined} />)}
        </div>
        <button className="wish-arrow" onClick={() => move(1)} aria-label={t('next')}>→</button>
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">{wish.title}</p>
    </StorySection>
  )
}

/* ---------- scratch card ---------- */
export function Scratch() {
  const { t, content: { SCRATCH_PRIZE } } = useLanguage()
  const scratchHere = t('scratchHere')
  const cv = useRef<HTMLCanvasElement>(null)
  const [done, setDone] = useState(false)
  useEffect(() => {
    const c = cv.current!, ctx = c.getContext('2d')!
    let dpr = Math.min(2, devicePixelRatio || 1)
    const paintCover = () => {
      const r = c.getBoundingClientRect()
      dpr = Math.min(2, devicePixelRatio || 1)
      c.width = Math.round(r.width * dpr)
      c.height = Math.round(r.height * dpr)
      const g = ctx.createLinearGradient(0, 0, c.width, c.height)
      g.addColorStop(0, '#d8c6a6'); g.addColorStop(0.5, '#f1e6d0'); g.addColorStop(1, '#ccb894')
      ctx.fillStyle = g; ctx.fillRect(0, 0, c.width, c.height)
      ctx.fillStyle = '#9b8562'; ctx.textAlign = 'center'
      const serif = getComputedStyle(c).getPropertyValue('--serif')
      ctx.font = `italic 300 ${26 * dpr}px ${serif}`
      ctx.fillText(scratchHere, c.width / 2, c.height / 2 + 8 * dpr)
    }
    paintCover()
    const resize = new ResizeObserver(paintCover)
    resize.observe(c)
    let last: [number, number] | null = null, down = false
    const at = (e: PointerEvent): [number, number] => { const b = c.getBoundingClientRect(); return [(e.clientX - b.left) * c.width / b.width, (e.clientY - b.top) * c.height / b.height] }
    const draw = (e: PointerEvent) => {
      const p = at(e)
      ctx.globalCompositeOperation = 'destination-out'
      ctx.lineWidth = 46 * dpr; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      ctx.beginPath(); ctx.moveTo(...(last ?? p)); ctx.lineTo(...p); ctx.stroke()
      last = p
    }
    const onDown = (e: PointerEvent) => { down = true; last = null; c.setPointerCapture(e.pointerId); draw(e) }
    const onMove = (e: PointerEvent) => { if (down) draw(e) }
    const onUp = (e: PointerEvent) => {
      down = false
      const px = ctx.getImageData(0, 0, c.width, c.height).data
      let clear = 0, total = 0
      for (let i = 3; i < px.length; i += 64) { total++; if (px[i] === 0) clear++ }
      if (clear / total > 0.45) { setDone(true); burst(e.clientX, e.clientY, 14) }
    }
    c.addEventListener('pointerdown', onDown); c.addEventListener('pointermove', onMove); c.addEventListener('pointerup', onUp)
    return () => {
      resize.disconnect()
      c.removeEventListener('pointerdown', onDown)
      c.removeEventListener('pointermove', onMove)
      c.removeEventListener('pointerup', onUp)
    }
  }, [scratchHere])
  return (
    <StorySection id="scratch" center>
      <Reveal><span className="eyebrow">{t('scratchEyebrow')}</span><h2>{t('scratchBefore')}<em>{t('scratchEm')}</em></h2></Reveal>
      <Reveal delay={0.15}>
        <div
          className="scratch"
          role="button"
          tabIndex={done ? -1 : 0}
          aria-disabled={done}
          aria-label={t(done ? 'scratchDone' : 'scratchLabel')}
          onKeyDown={event => {
            if (!done && (event.key === 'Enter' || event.key === ' ')) {
              event.preventDefault()
              setDone(true)
            }
          }}
        >
          <div className="prize" aria-hidden={!done}><h3>{SCRATCH_PRIZE.title}</h3><p>{SCRATCH_PRIZE.text}</p></div>
          <motion.canvas ref={cv} aria-hidden="true" animate={{ opacity: done ? 0 : 1 }} transition={{ duration: 0.8 }} style={{ pointerEvents: done ? 'none' : 'auto' }} />
        </div>
      </Reveal>
    </StorySection>
  )
}

/* ---------- cat ---------- */
export function Cat() {
  const { t, content: { NAME } } = useLanguage()
  const [pets, setPets] = useState(0)
  const [happy, setHappy] = useState(false)
  const [purrs, setPurrs] = useState<{ id: number; x: number; word: string }[]>([])
  const timer = useRef(0)
  const purrTimers = useRef(new Set<number>())
  const hunt = useHunt()
  const clueActive = hunt.isActive('cat')
  const lookingAtSky = hunt.isActive('star')
  useEffect(() => () => {
    clearTimeout(timer.current)
    purrTimers.current.forEach(clearTimeout)
  }, [])
  const pet = (e: React.MouseEvent) => {
    const foundClue = clueActive
    setPets(n => n + 1)
    hunt.find('cat', e)
    clearTimeout(timer.current)
    if (foundClue || lookingAtSky) {
      // Keep the eyes open so the transition into the sky-looking pose is visible.
      setHappy(false)
    } else {
      setHappy(true)
      timer.current = window.setTimeout(() => setHappy(false), 1100)
    }
    const id = Date.now()
    setPurrs(p => [...p, { id, x: (Math.random() - 0.5) * 120, word: t('purrs').split('|')[id % 4] }])
    const purrTimer = window.setTimeout(() => {
      setPurrs(p => p.filter(q => q.id !== id))
      purrTimers.current.delete(purrTimer)
    }, 1400)
    purrTimers.current.add(purrTimer)
    burst(e.clientX, e.clientY, 4)
  }
  return (
    <StorySection id="cat" center>
      <Reveal><span className="eyebrow">{t('catEyebrow')}</span><h2>{t('catBefore')}<em>{t('catEm')}</em></h2></Reveal>
      <motion.button className="cat" onClick={pet} aria-label={t('petCat')} whileTap={{ scale: 0.97 }}>
        <ClueMark show={clueActive} style={{ top: '6%', right: '4%' }} />
        <svg viewBox="0 0 200 220">
          <motion.path d="M138 196 C186 192 194 146 168 122" fill="none" stroke="#2a211d" strokeWidth="11" strokeLinecap="round"
            animate={{ rotate: happy ? [0, 14, -4, 12, 0] : [-4, 8, -4] }} transition={{ duration: happy ? 0.9 : 3.2, repeat: Infinity, ease: 'easeInOut' }} style={{ originX: 0, originY: 1 }} />
          <motion.g animate={{ scaleY: happy ? [1, 0.96, 1.01, 1] : 1 }} transition={{ duration: 0.6 }} style={{ originY: 1 }}>
            <path d="M58 204 C52 150 70 112 100 108 C130 112 148 150 142 204 Z" fill="#2a211d" />
            <ellipse cx="82" cy="204" rx="14" ry="7" fill="#3a2e28" />
            <ellipse cx="118" cy="204" rx="14" ry="7" fill="#3a2e28" />
            <g className={`cat-head${lookingAtSky ? ' cat-head-looking-up' : ''}`}>
              <path d="M66 64 L70 26 L96 50Z M134 64 L130 26 L104 50Z" fill="#2a211d" />
              <path d="M72 56 L74 36 L88 50Z M128 56 L126 36 L112 50Z" fill="#7a4d5a" />
              <circle cx="100" cy="86" r="40" fill="#2a211d" />
              {happy && !lookingAtSky ? (
                <g stroke="#e8c672" strokeWidth="3" fill="none" strokeLinecap="round">
                  <path d="M78 86 Q86 78 94 86" /><path d="M106 86 Q114 78 122 86" />
                </g>
              ) : (
                <g className="cat-eyes">
                  <ellipse cx="86" cy="84" rx="7" ry="9" fill="#e8c672" /><ellipse cx="114" cy="84" rx="7" ry="9" fill="#e8c672" />
                  <g className="cat-pupils">
                    <ellipse cx="86" cy="85" rx="2.4" ry="7" fill="#2a211d" /><ellipse cx="114" cy="85" rx="2.4" ry="7" fill="#2a211d" />
                  </g>
                </g>
              )}
              <path d="M96 99 L104 99 L100 104Z" fill="#e48aa4" />
              <g stroke="#f7f0e6" strokeOpacity=".45" strokeWidth="1.2" strokeLinecap="round">
                <path d="M74 100 L48 96 M74 105 L50 108 M126 100 L152 96 M126 105 L150 108" />
              </g>
              {happy && <><circle cx="76" cy="98" r="6" fill="#e48aa4" opacity=".35" /><circle cx="124" cy="98" r="6" fill="#e48aa4" opacity=".35" /></>}
            </g>
          </motion.g>
        </svg>
      </motion.button>
      <AnimatePresence>
        {purrs.map(p => (
          <motion.span key={p.id} className="purr" style={{ left: `calc(50% + ${p.x}px)`, top: '42%' }}
            initial={{ opacity: 0, y: 0 }} animate={{ opacity: [0, 1, 0], y: -70 }} transition={{ duration: 1.4, ease }}>
            {p.word}
          </motion.span>
        ))}
      </AnimatePresence>
      <MessageSlot className="cat-count" active={pets === 0 ? null : pets < 5 ? 'count' : pets < 10 ? 'likes' : 'whisperer'} messages={[
        { id: 'count', content: <p>{t(pets === 1 ? 'petCount' : 'petsCount', { n: pets })}</p> },
        { id: 'likes', content: <p>{t('catLikes', { name: NAME })}</p> },
        { id: 'whisperer', content: <p>{t('catWhisperer')}</p> },
      ]} />
    </StorySection>
  )
}

/* ---------- night sky ---------- */
function ShootingStar() {
  const [k, setK] = useState(0)
  const reducedMotion = useReducedMotion()
  useEffect(() => {
    if (reducedMotion) return
    const timer = setInterval(() => setK(n => n + 1), 5000)
    return () => clearInterval(timer)
  }, [reducedMotion])
  const pos = useMemo(() => ({ left: 45 + Math.random() * 50, top: Math.random() * 35 }), [k])
  return (
    <motion.div key={k} className="shooting" style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
      initial={{ x: 0, y: 0, opacity: 0 }} animate={{ x: -360, y: 160, opacity: [0, 1, 0] }} transition={{ duration: 1.3, ease: 'easeOut' }} />
  )
}

/** One star that was "there long before you": dim, until it's the clue. */
function HuntStar() {
  const { t } = useLanguage()
  const hunt = useHunt()
  const on = hunt.isActive('star')
  return (
    <motion.button
      className="hunt-star"
      aria-label={t('oldStar')}
      onClick={e => { e.stopPropagation(); hunt.find('star', e) }}
      style={{ pointerEvents: on ? 'auto' : 'none' }}
      animate={on ? { scale: [1, 1.25, 1], opacity: 1 } : { scale: 0.5, opacity: 0.35 }}
      transition={on ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.6 }}
    >
      <Sparkle size={26} />
      <ClueMark show={on} style={{ top: -30, left: 16 }} />
    </motion.button>
  )
}

export function Sky() {
  const { t, content: { STAR_WISHES } } = useLanguage()
  const stars = useMemo(() => Array.from({ length: 90 }, () => ({ l: Math.random() * 100, t: Math.random() * 100, s: 1 + Math.random() * 1.8, d: 2 + Math.random() * 4, dl: -Math.random() * 4 })), [])
  const [placed, setPlaced] = useState<{ id: number; x: number; y: number; s: number }[]>([])
  const [wish, setWish] = useState<number | null>(null)
  const ref = useRef<HTMLElement>(null)
  const starId = useRef(0)
  const place = (e: React.MouseEvent) => {
    const r = ref.current!.getBoundingClientRect()
    const star = { id: ++starId.current, x: e.clientX - r.left, y: e.clientY - r.top, s: 16 + Math.random() * 14 }
    setPlaced(previous => [...previous.slice(-59), star])
    setWish((starId.current - 1) % STAR_WISHES.length)
  }
  return (
    <StorySection id="sky" className="sky" ref={ref} onClick={place} center>
      {stars.map((s, i) => <span key={i} className="star" style={{ left: `${s.l}%`, top: `${s.t}%`, width: s.s, height: s.s, animationDuration: `${s.d}s`, animationDelay: `${s.dl}s` }} />)}
      <ShootingStar />
      <HuntStar />
      {placed.map(p => (
        <motion.div key={p.id} className="placed" style={{ left: p.x - p.s / 2, top: p.y - p.s / 2, filter: 'drop-shadow(0 0 8px #ffe3a3aa)' }}
          initial={{ scale: 0, rotate: -90, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 12 }}>
          <motion.div animate={{ opacity: [1, 0.6, 1] }} transition={{ duration: 3, repeat: Infinity }}><Sparkle size={p.s} /></motion.div>
        </motion.div>
      ))}
      <div className="sky-content">
        <Reveal><span className="eyebrow">{t('skyEyebrow')}</span><h2>{t('skyBefore')}<em>{t('skyEm')}</em></h2><p className="lede">{t('skyText')}</p></Reveal>
        <MessageSlot className="sky-wish" active={wish === null ? null : String(wish)} messages={STAR_WISHES.map((text, i) => ({
          id: String(i), content: <p>{text}</p>,
        }))} />
      </div>
    </StorySection>
  )
}

/* ---------- letter + finale ---------- */
export function Letter() {
  const { t, content: { LETTER } } = useLanguage()
  const hunt = useHunt()
  return (
    <StorySection id="letter" narrow>
      <Reveal><span className="eyebrow" style={{ textAlign: 'center' }}>{t('oneMore')}</span></Reveal>
      <Reveal delay={0.1}>
        <div className="letter">
          {LETTER.map((l, i) => (
            <p key={i}>{l}</p>
          ))}
          <MessageSlot className="letter-signature" active={hunt.solved ? 'signed' : hunt.step === 0 ? 'start' : 'started'} messages={[
            { id: 'signed', content: <p className="sign">{INITIALS}</p> },
            { id: 'start', content: (
              <div className="mystery">
                <button className="hunt-start" onClick={() => hunt.start()}>
                  <span className="mystery-seal" aria-hidden>?</span>
                  <span>{t('findAuthor')}</span>
                  <span className="hunt-start-arrow" aria-hidden>→</span>
                </button>
              </div>
            ) },
            { id: 'started', content: (
              <div className="mystery-status">
                <span className="mystery-seal" aria-hidden>?</span>
                <span>{t('firstClue')}</span>
              </div>
            ) },
          ]} />
        </div>
      </Reveal>
    </StorySection>
  )
}

const FULL = motionValue(1)

export function Finale({ onReplay }: { onReplay: () => void }) {
  const { t, content: { CREDITS, NAME } } = useLanguage()
  return (
    <StorySection id="finale" className="finale" center>
      <Reveal><span className="eyebrow">{t('credits')}</span></Reveal>
      <dl className="credits">
        {CREDITS.map(([role, who]) => (
          <div key={role}>
            <dt>{role}</dt>
            <dd>{who}</dd>
          </div>
        ))}
      </dl>
      <Reveal><div style={{ width: 150, margin: '0 auto 24px' }}><Peony progress={FULL} /></div></Reveal>
      <Reveal delay={0.15}><h2>{t('birthday')} <em>{NAME}.</em></h2></Reveal>
      <Reveal delay={0.3}><button className="again" onClick={onReplay}>{t('replay')}</button></Reveal>
    </StorySection>
  )
}
