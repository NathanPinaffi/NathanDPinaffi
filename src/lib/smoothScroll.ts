import { useLayoutEffect } from 'react'
import Lenis from '@studio-freight/lenis'
import { gsap, ScrollTrigger, prefersReducedMotion } from './motion'

let lenis: Lenis | null = null

/** Lenis dirigido pelo ticker do GSAP, para rolagem e ScrollTrigger lerem o mesmo quadro. */
export function useSmoothScroll() {
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const instance = new Lenis({ lerp: 0.1 })
    lenis = instance
    instance.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => instance.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      instance.destroy()
      lenis = null
    }
  }, [])
}

export function scrollToId(id: string) {
  const target = document.getElementById(id)
  if (!target) return
  if (lenis) lenis.scrollTo(target, { duration: 1.6 })
  else target.scrollIntoView()
}

/** Trava a página enquanto o leitor do blog está aberto. */
export function lockScroll(locked: boolean) {
  if (lenis) locked ? lenis.stop() : lenis.start()
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}
