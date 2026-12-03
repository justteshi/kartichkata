import { useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'motion/react'
import { Bursts, Petals } from './fx'
import { HuntProvider } from './hunt'
import { Cake, Envelope } from './Intro'
import { LanguageSwitch } from './i18n'
import { Bloom, Cat, Finale, Hero, Hike, Letter, Scratch, Shelf, Sky, Wishes } from './Sections'

type Stage = 'envelope' | 'cake' | 'story'

function Story({ onReplay }: { onReplay: () => void }) {
  return (
    <main className="story" id="story">
      <div className="progress" aria-hidden="true" />
      <Hero />
      <Bloom />
      <Shelf />
      <Hike />
      <Wishes />
      <Scratch />
      <Sky />
      <Cat />
      <Letter />
      <Finale onReplay={onReplay} />
    </main>
  )
}

export default function App() {
  // open with #story to skip the envelope and cake
  const [stage, setStage] = useState<Stage>(location.hash === '#story' ? 'story' : 'envelope')
  // bumping `run` remounts everything, so every section starts fresh
  const [run, setRun] = useState(0)
  useEffect(() => { scrollTo(0, 0) }, [stage, run])

  const replay = () => {
    history.replaceState(null, '', location.pathname + location.search)
    setStage('envelope')
    setRun(r => r + 1)
  }

  return (
    <MotionConfig reducedMotion="user">
      <LanguageSwitch />
      <HuntProvider key={run}>
        <Petals />
        <AnimatePresence mode="wait">
          {stage === 'envelope' && <Envelope key={`e${run}`} onDone={() => setStage('cake')} />}
          {stage === 'cake' && <Cake key={`c${run}`} onDone={() => setStage('story')} />}
          {stage === 'story' && <Story key={`s${run}`} onReplay={replay} />}
        </AnimatePresence>
        <Bursts />
      </HuntProvider>
    </MotionConfig>
  )
}
