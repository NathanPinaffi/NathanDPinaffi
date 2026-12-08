import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Lang, Localized } from '../data/portfolioContent'

interface LanguageValue {
  lang: Lang
  setLang: (lang: Lang) => void
  t: (text: Localized) => string
}

const LanguageContext = createContext<LanguageValue | null>(null)
const KEY = 'np-lang'

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'pt' || saved === 'en') return saved
  } catch { /* armazenamento indisponível */ }
  return 'pt'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setState] = useState<Lang>(initialLang)
  const setLang = useCallback((next: Lang) => {
    setState(next)
    try { localStorage.setItem(KEY, next) } catch { /* armazenamento indisponível */ }
  }, [])
  useEffect(() => { document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en-US' }, [lang])
  const value = useMemo(() => ({ lang, setLang, t: (text: Localized) => text[lang] }), [lang, setLang])
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const value = useContext(LanguageContext)
  if (!value) throw new Error('useLanguage precisa de LanguageProvider')
  return value
}
