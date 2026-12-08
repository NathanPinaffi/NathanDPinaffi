import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { distanceFromCampinas } from '../canvas/scenes'
import { story, universities, type University } from '../data/portfolioContent'
import { useLanguage } from '../lib/language'
import { gsap, prefersReducedMotion } from '../lib/motion'
import { stage } from '../lib/stage'
import { ChalkNote } from './Chalk'

/** Terminal que digita conforme a rolagem. */
export function Terminal() {
  const ref = useRef<HTMLDivElement>(null)
  const out = useRef<HTMLPreElement>(null)
  const { lang, t } = useLanguage()
  const text = t(story.systems.terminal)
  useLayoutEffect(() => {
    const el = out.current!
    el.textContent = text
    if (prefersReducedMotion()) return
    const state = { n: 0 }
    const context = gsap.context(() => {
      gsap.to(state, {
        n: text.length, ease: 'none',
        onUpdate: () => { el.textContent = text.slice(0, Math.round(state.n)) },
        scrollTrigger: { trigger: ref.current, start: 'top 85%', end: 'bottom 60%', scrub: 0.3 },
      })
    })
    el.textContent = ''
    return () => context.revert()
  }, [text, lang])
  return (
    <div ref={ref} className="glass mt-10 overflow-hidden">
      <p className="sr-only">{text}</p>
      <div aria-hidden="true" className="grid p-5 font-mono text-[0.82rem] leading-relaxed sm:p-6 sm:text-[0.95rem]">
        {/* A cópia invisível reserva a altura final. */}
        <pre className="invisible col-start-1 row-start-1 font-mono whitespace-pre-wrap">{text + ' '}</pre>
        <div className="col-start-1 row-start-1"><pre ref={out} className="inline font-mono whitespace-pre-wrap text-[#c9f7ce]" /><span className="caret ml-0.5 inline-block h-[1em] w-[0.55em] translate-y-[0.15em] bg-pixel" /></div>
      </div>
    </div>
  )
}

/** Distância da rota do globo: contada pela rolagem e refeita para o campus escolhido. */
export function FlightCard({ campus }: { campus: University | null }) {
  const card = useRef<HTMLDivElement>(null)
  const number = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const route = useRef({ progress: prefersReducedMotion() ? 1 : 0, km: 8800 })
  const { lang, t } = useLanguage()

  const paint = useCallback(() => {
    const { progress, km } = route.current
    number.current!.textContent = new Intl.NumberFormat(lang === 'pt' ? 'pt-BR' : 'en-US').format(Math.round((km * progress) / 10) * 10)
  }, [lang])

  useLayoutEffect(() => {
    paint()
    if (prefersReducedMotion()) return
    const context = gsap.context(() => {
      const scrollTrigger = { trigger: card.current, start: 'top 95%', end: 'top 50%', scrub: 0.6 }
      gsap.fromTo(route.current, { progress: 0 }, { progress: 1, ease: 'none', onUpdate: paint, scrollTrigger })
      gsap.fromTo(bar.current, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { ...scrollTrigger } })
    })
    return () => context.revert()
  }, [paint])

  useLayoutEffect(() => {
    const km = campus ? distanceFromCampinas(campus.at) : 8800
    const tween = gsap.to(route.current, { km, duration: prefersReducedMotion() ? 0 : 0.9, ease: 'power2.out', onUpdate: paint })
    return () => { tween.kill() }
  }, [campus, paint])

  return (
    <div ref={card} className="glass mt-10 p-6 sm:p-7">
      <div className="flex items-baseline justify-between gap-4 font-display text-lg font-medium"><span>Campinas</span><span className="text-right">{campus?.name ?? t(story.horizon.destination)}</span></div>
      <div className="mt-4 h-1 bg-white/10"><div ref={bar} className="h-full origin-left bg-pixel" /></div>
      <p className="mt-5 flex items-baseline gap-2"><span ref={number} className="font-display text-5xl font-medium tabular-nums" /><span className="text-xl text-mist">km</span></p>
      <p className="mt-1 text-mist">{t(campus ? story.horizon.distanceTo : story.horizon.distance)}</p>
    </div>
  )
}

/** Universidades da candidatura. Escolher uma leva a rota do globo até o campus. */
export function Universities({ value, onChange }: { value: University | null; onChange: (u: University | null) => void }) {
  const { t } = useLanguage()
  useEffect(() => { stage.campus = value }, [value])
  return (
    <div id="universidades" className="mt-8">
      <p className="text-mist">{t(story.horizon.hint)}</p>
      <ul className="mt-4 grid grid-cols-2 gap-3">
        {universities.map((u, i) => {
          const on = value?.name === u.name
          return (
            <li key={u.name}>
              <motion.button
                type="button" aria-pressed={on} onClick={() => onChange(on ? null : u)}
                whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }} transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                className={`glass flex h-full w-full cursor-pointer flex-col items-start gap-3 !rounded-2xl p-3 text-left ${on ? 'outline-2 outline-pixel' : ''}`}
              >
                {/* Os logos são escuros e feitos para fundo claro, por isso a placa branca. */}
                <span className={`flex h-24 w-full items-center justify-center rounded-xl px-3 py-2.5 ${u.logo ? 'bg-white' : 'bg-white/5'}`}>
                  {u.logo
                    ? <img src={u.logo} alt="" className="h-full w-full object-contain" />
                    : <span className="font-pixel text-5xl leading-none text-pixel">{i + 1}</span>}
                </span>
                <span className="w-full min-w-0 px-1 pb-1">
                  <span className="flex items-start gap-2 font-display text-[1.0625rem] leading-tight font-medium sm:gap-3 sm:text-xl">
                    {u.logo && <span className={`flex h-6 w-6 shrink-0 items-center justify-center font-pixel text-lg leading-none text-obsidian ${on ? 'bg-chalk' : 'bg-pixel'}`}>{i + 1}</span>}
                    {u.name}
                  </span>
                  <span className="mt-1.5 block text-sm leading-snug text-mist">{u.place}</span>
                </span>
              </motion.button>
            </li>
          )
        })}
      </ul>
      <ChalkNote text={t(story.horizon.others)} size={26} className="mt-5 justify-end" />
    </div>
  )
}
