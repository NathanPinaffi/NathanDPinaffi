import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { instagram } from '../data/portfolioContent'
import { useLanguage } from '../lib/language'
import { gsap, prefersReducedMotion } from '../lib/motion'

/** Contador de seguidores: sobe de zero quando aparece e se corrige se o Instagram trouxer um número novo. */
export function Followers() {
  const { lang, t } = useLanguage()
  const box = useRef<HTMLDivElement>(null)
  const number = useRef<HTMLSpanElement>(null)
  const count = useRef({ n: 0 })
  const [total, setTotal] = useState(instagram.followers)
  const [seen, setSeen] = useState(false)
  const format = new Intl.NumberFormat(lang === 'pt' ? 'pt-BR' : 'en-US')

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      setSeen(true)
      // Em produção, api/instagram.js responde com o número do momento. Sem resposta, fica o número salvo.
      if (import.meta.env.PROD) fetch('/api/instagram').then((r) => r.json()).then((d) => { if (Number.isInteger(d.followers)) setTotal(d.followers) }).catch(() => {})
    }, { threshold: 0.6 })
    observer.observe(box.current!)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const paint = () => { number.current!.textContent = format.format(Math.round(count.current.n)) }
    paint()
    if (!seen) return
    const tween = gsap.to(count.current, { n: total, duration: prefersReducedMotion() ? 0 : count.current.n ? 0.8 : 2.4, ease: 'power3.out', onUpdate: paint, onComplete: paint })
    return () => { tween.kill() }
  }, [total, seen, lang])

  return (
    <div ref={box}>
      <p className="sr-only">{format.format(total)} {t(instagram.followersLabel)}</p>
      <p aria-hidden="true" className="relative font-pixel text-[6.5rem] leading-[0.8] text-pixel tabular-nums drop-shadow-[0_0_28px_rgb(58_189_73/0.45)] sm:text-[8.5rem]">
        {/* O número final, invisível, guarda a largura: nada se mexe enquanto conta. */}
        <span className="invisible">{format.format(total)}</span>
        <span ref={number} className="absolute top-0 left-0" />
      </p>
      <p aria-hidden="true" className="mt-4 text-lg text-mist">{t(instagram.followersLabel)}</p>
    </div>
  )
}
