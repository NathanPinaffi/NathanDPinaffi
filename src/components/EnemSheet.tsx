import { useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import results from '../assets/enem-2024.webp'
import { enemEssay } from '../data/enemEssay'
import { enem } from '../data/portfolioContent'
import { useLanguage } from '../lib/language'
import { drawMarks, gsap, prefersReducedMotion, ScrollTrigger } from '../lib/motion'
import { ChalkMark } from './Chalk'

/** Altura de uma linha da folha e linhas visíveis antes de abrir. */
const LINE = 32
const PREVIEW = LINE * 13

/** A redação é escrita e a nota sobe conforme a rolagem. O texto completo abre no próprio cartão. */
export function EnemSheet() {
  const root = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const number = useRef<HTMLSpanElement>(null)
  const [open, setOpen] = useState(false)
  const { lang, t } = useLanguage()

  useLayoutEffect(() => {
    number.current!.textContent = String(enem.score)
    if (prefersReducedMotion()) return
    const state = { n: 0 }
    const context = gsap.context(() => {
      gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 85%', end: '+=460', scrub: 0.5 } })
        .fromTo('[data-essay]', { clipPath: `inset(0 0 100% 0)` }, { clipPath: 'inset(0 0 0% 0)', ease: `steps(${PREVIEW / LINE})`, duration: 8 }, 0)
        .to(state, { n: enem.score, ease: 'none', duration: 8, onUpdate: () => { number.current!.textContent = String(Math.round(state.n)) } }, 0)
        .set('[data-essay]', { clipPath: 'none' })
      drawMarks(root.current!.querySelectorAll('[data-mark]'), { trigger: root.current, start: () => `top+=460 85%` })
    }, root)
    number.current!.textContent = '0'
    return () => context.revert()
  }, [lang])

  const toggle = () => {
    // Ao fechar, volta ao topo do cartão para a pessoa não se perder na página.
    if (open) card.current!.scrollIntoView({ block: 'start' })
    setOpen(!open)
  }

  return (
    <div ref={root} className="w-full min-w-0 scroll-mt-28 lg:max-w-[40rem] lg:justify-self-end">
      <div ref={card} className="glass scroll-mt-28 p-6 sm:p-9">
        <div className="flex items-center justify-between gap-6">
          <h3 className="font-display text-xl font-medium sm:text-2xl">{t(enem.sheet)}</h3>
          <div className="text-right">
            <p className="sr-only">{t(enem.alt)}</p>
            <span aria-hidden="true" className="inline-block min-w-[1.9em] text-center font-display text-6xl leading-none font-medium text-pixel tabular-nums sm:text-8xl"><ChalkMark kind="circle"><span ref={number} className="inline-block min-w-[1.75em] px-2">{enem.score}</span></ChalkMark></span>
            <span aria-hidden="true" className="mt-4 block text-mist">{t(enem.outOf)}</span>
          </div>
        </div>

        <motion.div
          id="enem-essay" className="relative mt-8 overflow-hidden" initial={false}
          animate={{ height: open ? 'auto' : PREVIEW }} transition={{ type: 'spring', stiffness: 170, damping: 28 }}
          onAnimationComplete={() => ScrollTrigger.refresh()}
          style={{ maskImage: open ? 'none' : `linear-gradient(#000 ${PREVIEW - LINE * 3}px, transparent ${PREVIEW}px)` }}
        >
          <div className="essay-lines">
            <div data-essay lang="pt-BR" className="font-hand text-[1.45rem] text-[#e2f1e4]" style={{ lineHeight: `${LINE}px` }}>
              {enemEssay.map((paragraph, i) => <p key={i} className="indent-10">{paragraph}</p>)}
            </div>
          </div>
        </motion.div>

        <button type="button" onClick={toggle} aria-expanded={open} aria-controls="enem-essay" className="mt-5 flex min-h-11 cursor-pointer items-center gap-2 text-lg font-medium hover:text-pixel">
          {t(open ? enem.close : enem.open)}
          <ChevronDown size={20} aria-hidden="true" className={`text-pixel transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>
    </div>
  )
}

/** Boletim do participante, com as outras notas e o número de inscrição apagados. */
export function EnemResults() {
  const { t } = useLanguage()
  return (
    <figure className="glass mt-8 p-3">
      <img src={results} alt={t(enem.resultsAlt)} width={1332} height={717} loading="lazy" className="block h-auto w-full rounded-xl" />
      <figcaption className="px-2 pt-3 pb-1 text-sm leading-relaxed text-mist">{t(enem.resultsCaption)}</figcaption>
    </figure>
  )
}
