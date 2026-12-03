import { MotionConfig } from 'motion/react'
import { Bursts, Petals } from './fx'
import { LanguageSwitch } from './i18n'
import { Hero } from './Sections'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageSwitch />
      <Petals />
      <main className="story single-section" id="story">
        <Hero />
      </main>
      <Bursts />
    </MotionConfig>
  )
}
