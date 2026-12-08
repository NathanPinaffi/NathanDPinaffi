import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Sublinhados e círculos de giz: um traço lento, que começa e termina macio, um depois do outro. */
export function drawMarks(marks: NodeListOf<Element>, scrollTrigger: ScrollTrigger.Vars) {
  gsap.set(marks, { strokeDashoffset: 1010, opacity: 0 })
  gsap.timeline({ scrollTrigger: { ...scrollTrigger, toggleActions: 'play none none reverse' } })
    .timeScale(1.4) // velocidade do giz: 1 = original, 1.4 = 40% mais rápido
    .to(marks, { strokeDashoffset: 0, duration: 2, ease: 'sine.inOut', stagger: 1.1 }, 0.25)
    .to(marks, { opacity: 0.9, duration: 0.6, ease: 'sine.out', stagger: 1.1 }, 0.25)
}

export { gsap, ScrollTrigger }
