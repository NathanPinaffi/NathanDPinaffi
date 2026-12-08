import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { writeLines } from '../canvas/chalk'

/** Textura de giz, usada por todos os riscos em SVG. */
export function ChalkFilter() {
  return (
    <svg aria-hidden="true" className="absolute h-0 w-0">
      <filter id="chalk" x="-10%" y="-30%" width="120%" height="160%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.5" result="rough" />
        <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3.2 2.5" result="grain" />
        <feComposite in="rough" in2="grain" operator="in" />
      </filter>
    </svg>
  )
}

/** Cada risco mede 1000: o GSAP arredonda strokeDashoffset para inteiros, e com medida 1 o traço saltaria. */
const stroke = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', pathLength: 1000, strokeDasharray: '1000 2000' } as const

/** Sublinha ou circula um trecho. O NarrativeStream risca devagar quando o trecho chega ao centro da tela. */
export function ChalkMark({ kind, children }: { kind: 'underline' | 'circle'; children: React.ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [{ w, h }, setSize] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const read = () => setSize({ w: ref.current!.offsetWidth, h: ref.current!.offsetHeight })
    read()
    const observer = new ResizeObserver(read)
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])
  const path = !w ? 'M0 0' : kind === 'underline'
    ? `M-1 ${h - 1}C${w * 0.28} ${h - 4} ${w * 0.68} ${h + 2} ${w + 2} ${h - 2}`
    : `M${w * 0.62} ${-h * 0.04}C${w * 0.2} ${-h * 0.2} ${-w * 0.12} ${h * 0.12} ${-w * 0.07} ${h * 0.55}C${-w * 0.02} ${h * 1.12} ${w * 0.5} ${h * 1.16} ${w * 0.86} ${h * 1.0}C${w * 1.16} ${h * 0.84} ${w * 1.14} ${h * 0.16} ${w * 0.8} ${h * 0.02}C${w * 0.6} ${-h * 0.08} ${w * 0.4} ${-h * 0.1} ${w * 0.2} ${h * 0.04}`
  return (
    <span ref={ref} className="relative inline-block whitespace-nowrap">
      {children}
      <svg aria-hidden="true" width={w} height={h} className="pointer-events-none absolute top-0 left-0 overflow-visible text-[rgb(var(--chalk))]" style={{ filter: 'url(#chalk)' }}>
        <path data-mark d={path} strokeWidth={2.6} {...stroke} />
      </svg>
    </span>
  )
}

const ARROWS = {
  right: 'M2 30C22 8 52 4 88 18M74 6L89 18L72 27',
  left: 'M88 30C68 8 38 4 2 18M16 6L1 18L18 27',
  down: 'M22 2C50 2 66 12 68 35M56 24L68 37L80 22',
  up: 'M70 36C40 36 22 26 18 4M8 16L18 3L30 14',
}

/** Anotação à mão, escrita risco a risco. */
export function ChalkNote({ text, arrow, size = 22, className = '' }: { text: string; arrow?: keyof typeof ARROWS; size?: number; className?: string }) {
  const note = useMemo(() => writeLines(text.split('\n'), 8), [text])
  const k = size / 21
  const drawn = (
    <svg viewBox={`0 0 ${note.w} ${note.h}`} style={{ width: note.w * k, filter: 'url(#chalk)' }} className="h-auto min-w-0 shrink overflow-visible">
      {note.strokes.map((s, i) => <path key={i} data-chalk d={`M${s.map((n) => n.toFixed(1)).join(' ')}`} strokeWidth={2.1} {...stroke} />)}
    </svg>
  )
  const line = arrow && (
    <svg viewBox="0 0 92 40" className="w-16 shrink-0 overflow-visible" style={{ filter: 'url(#chalk)' }}>
      {ARROWS[arrow].split(/(?=M)/).map((d) => <path key={d} data-chalk d={d} strokeWidth={3.4} {...stroke} />)}
    </svg>
  )
  return (
    <div data-note className={`flex max-w-full min-w-0 items-center gap-3 text-[rgb(var(--chalk))] ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="flex min-w-0 items-center gap-3">{(arrow === 'left' || arrow === 'up') && line}{drawn}{(arrow === 'right' || arrow === 'down') && line}</span>
    </div>
  )
}
