import { forwardRef, useEffect, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react'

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

/** One untransformed, naturally sized container for every chapter. */
export const StorySection = forwardRef<HTMLElement, SectionProps>(function StorySection(
  { children, className = '', center, narrow, ...props }, ref,
) {
  return (
    <section {...props} ref={ref} className={`block ${className}`}>
      <div className={`wrap${center ? ' center' : ''}${narrow ? ' wrap-narrow' : ''}`}>{children}</div>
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
