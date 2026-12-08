import { motion, useScroll, useSpring } from 'framer-motion'
import { nav, type Lang } from '../data/portfolioContent'
import { useLanguage } from '../lib/language'
import { scrollToId } from '../lib/smoothScroll'
import { Mark } from './Primitives'

const LANGS: { id: Lang; label: string; name: string }[] = [
  { id: 'pt', label: 'PT', name: 'Português (PT-BR)' },
  { id: 'en', label: 'EN', name: 'English (EN-US)' },
]

export function Navbar() {
  const { lang, setLang, t } = useLanguage()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 })
  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); scrollToId(id) }

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6 lg:px-10 lg:pt-5">
      <motion.div className="fixed inset-x-0 top-0 h-0.5 origin-left" style={{ scaleX, background: 'rgb(var(--glow))' }} />
      <div className="glass nav-glass mx-auto flex max-w-[1360px] items-center justify-between gap-2 !rounded-full py-1.5 pr-3 pl-5 sm:gap-3 sm:pr-4 sm:pl-7">
        <a href="#home" onClick={go('home')} aria-label="Nathan Pinaffi" className="flex h-11 w-11 items-center">
          <Mark className="w-10 text-chalk" />
        </a>
        <nav aria-label={lang === 'pt' ? 'Principal' : 'Main'} className="flex items-center gap-4 sm:gap-10 lg:gap-20">
          {nav.map((item) => (
            <a
              key={item.id} href={`#${item.id}`} onClick={go(item.id)}
              className={`h-11 items-center font-pixel text-xl tracking-wide text-chalk/80 uppercase transition-colors hover:text-pixel sm:text-2xl ${item.id === 'home' ? 'hidden sm:flex' : 'flex'}`}
            >
              {t(item.label)}
            </a>
          ))}
        </nav>
        <div className="flex" role="group" aria-label={lang === 'pt' ? 'Idioma' : 'Language'}>
          {LANGS.map((l) => (
            <button
              key={l.id} type="button" onClick={() => setLang(l.id)} aria-pressed={lang === l.id} aria-label={l.name}
              className={`relative h-11 w-9 cursor-pointer font-mono text-sm transition-colors ${lang === l.id ? 'text-obsidian' : 'text-mist hover:text-chalk'}`}
            >
              {lang === l.id && <motion.span layoutId="lang" className="absolute inset-x-0 inset-y-1.5 rounded-full bg-pixel" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
              <span className="relative">{l.label}</span>
            </button>
          ))}
        </div>
      </div>
    </header>
  )
}
