import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { en, type Translation } from './locales/en'
import { bg } from './locales/bg'

type Locale = 'en' | 'bg'
type Key = keyof typeof en.ui
const translations: Record<Locale, Translation> = { en, bg }
const Context = createContext<{ locale: Locale; setLocale: (locale: Locale) => void } | null>(null)

function initialLocale(): Locale {
  const requested = new URLSearchParams(location.search).get('lang')
  if (requested === 'en' || requested === 'bg') return requested
  try {
    const saved = localStorage.getItem('gabi-language')
    if (saved === 'en' || saved === 'bg') return saved
  } catch { /* Private browsing can disable storage. */ }
  return navigator.language.toLowerCase().startsWith('bg') ? 'bg' : 'en'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, updateLocale] = useState<Locale>(initialLocale)
  const setLocale = (next: Locale) => {
    const url = new URL(location.href)
    url.searchParams.set('lang', next)
    history.replaceState(null, '', url)
    updateLocale(next)
  }
  useEffect(() => {
    const copy = translations[locale]
    document.documentElement.lang = locale
    document.title = copy.ui.pageTitle
    const metadata = {
      'meta[name="description"]': copy.ui.description,
      'meta[property="og:title"]': copy.ui.pageTitle,
      'meta[property="og:description"]': copy.ui.description,
      'meta[property="og:locale"]': locale === 'bg' ? 'bg_BG' : 'en_US',
      'meta[property="og:locale:alternate"]': locale === 'bg' ? 'en_US' : 'bg_BG',
      'meta[name="twitter:title"]': copy.ui.pageTitle,
      'meta[name="twitter:description"]': copy.ui.description,
      'meta[property="og:image:alt"]': copy.ui.socialImageAlt,
      'meta[name="twitter:image:alt"]': copy.ui.socialImageAlt,
    }
    for (const [selector, value] of Object.entries(metadata)) {
      document.querySelector(selector)?.setAttribute('content', value)
    }
    try { localStorage.setItem('gabi-language', locale) } catch { /* Optional preference. */ }
  }, [locale])
  return <Context.Provider value={{ locale, setLocale }}>{children}</Context.Provider>
}

export function useLanguage() {
  const context = useContext(Context)
  if (!context) throw new Error('LanguageProvider is missing')
  const content = translations[context.locale]
  const t = (key: Key, values: Record<string, string | number> = {}) =>
    content.ui[key].replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? `{${name}}`))
  return { ...context, content, t }
}

export function LanguageSwitch() {
  const { locale, setLocale, t } = useLanguage()
  return (
    <nav className="language-switch" aria-label={t('language')}>
      <button type="button" lang="en" aria-label="English" aria-pressed={locale === 'en'} onClick={() => setLocale('en')}>EN</button>
      <span aria-hidden> / </span>
      <button type="button" lang="bg" aria-label="Български" aria-pressed={locale === 'bg'} onClick={() => setLocale('bg')}>БГ</button>
    </nav>
  )
}
