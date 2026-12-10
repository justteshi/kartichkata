import { createContext, forwardRef, useContext, useEffect, useImperativeHandle, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react'

import { useInView } from 'motion/react'

const SectionEntered = createContext(true)
export const useSectionEntered = () => useContext(SectionEntered)

const ENTRANCE_QUERY = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

/** Text entrances are an enhancement for mouse users, never a gate on touch content. */
export function useEntranceAnimation() {
  const [enabled, setEnabled] = useState(() => matchMedia(ENTRANCE_QUERY).matches)
  useEffect(() => {
    const query = matchMedia(ENTRANCE_QUERY)
    const update = () => setEnabled(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return enabled
}

type SectionProps = ComponentPropsWithoutRef<'section'> & { center?: boolean; narrow?: boolean }

/** A full-screen chapter; its entrance starts once it reaches the upper viewport. */
export const StorySection = forwardRef<HTMLElement, SectionProps>(function StorySection(
  { children, className = '', center, narrow, ...props }, ref,
) {
  const section = useRef<HTMLElement>(null)
  useImperativeHandle(ref, () => section.current!, [])
  const [height, setHeight] = useState(() => window.innerHeight)
  useEffect(() => {
    const resize = () => setHeight(window.innerHeight)
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])
  // A narrow observation band at 20–25% of the viewport prevents a glimpse of
  // the next chapter from consuming its one-time animations. Pixel margins
  // avoid IntersectionObserver's width-relative percentage calculations.
  const entered = useInView(section, {
    once: true,
    margin: `${-height * 0.2}px 0px ${-height * 0.75}px 0px`,
  })
  return (
    <section {...props} ref={section} className={`block ${className}`} data-entered={entered}>
      <SectionEntered.Provider value={entered}>
        <div className={`wrap${center ? ' center' : ''}${narrow ? ' wrap-narrow' : ''}`}>{children}</div>
      </SectionEntered.Provider>
    </section>
  )
})

/** All alternatives share a grid cell, reserving the tallest message before interaction. */
export function MessageSlot({ messages, active, className = '' }: {
  messages: { id: string; content: ReactNode }[]
  active: string | null
  className?: string
}) {
  return (
    <div className={`message-slot ${className}`} aria-live="polite">
      {messages.map(({ id, content }) => (
        <div key={id} className="message-option" data-active={id === active} aria-hidden={id !== active}>
          {content}
        </div>
      ))}
    </div>
  )
}
