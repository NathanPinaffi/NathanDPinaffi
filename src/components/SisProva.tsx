import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import banco from '../assets/sisprova-banco.webp'
import classroom from '../assets/sisprova-classroom.webp'
import login from '../assets/sisprova-login.webp'
import turmas from '../assets/sisprova-turmas.webp'
import { sisprova } from '../data/portfolioContent'
import { useLanguage } from '../lib/language'

const IMAGES = { login, turmas, banco, classroom }

/** Telas reais do sistema em uma moldura de vidro. */
export function SisProvaScreens() {
  const { t } = useLanguage()
  const [index, setIndex] = useState(0)
  const screen = sisprova.screens[index]
  return (
    <figure className="w-full min-w-0">
      <div data-tilt className="glass p-3 sm:p-4">
        <div className="relative aspect-[637/392] overflow-hidden rounded-xl bg-[#f1f1f1]">
          <AnimatePresence initial={false}>
            <motion.img
              key={screen.id} src={IMAGES[screen.id]} alt={t(screen.alt)}
              className="absolute inset-0 h-full w-full object-cover object-top"
              initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}
            />
          </AnimatePresence>
        </div>
        <div role="group" aria-label={t(sisprova.title)} className="mt-3 grid grid-cols-4 gap-1">
          {sisprova.screens.map((s, i) => (
            <button
              key={s.id} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}
              className={`relative min-h-11 cursor-pointer px-1 text-[0.82rem] leading-tight font-medium transition-colors sm:text-[0.95rem] ${i === index ? 'text-obsidian' : 'text-mist hover:text-chalk'}`}
            >
              {i === index && <motion.span layoutId="screen" className="absolute inset-0 rounded-full bg-pixel" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
              <span className="relative">{t(s.label)}</span>
            </button>
          ))}
        </div>
      </div>
      <figcaption className="mt-4 px-2 text-sm leading-relaxed text-mist">{t(sisprova.source)}</figcaption>
    </figure>
  )
}
