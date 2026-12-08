import { useMemo, useRef, type ReactNode } from 'react'
import katex from 'katex'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { MARK, MARK_DOT, PIXEL_ICONS, type IconName } from '../lib/shapes'
import { ChalkMark } from './Chalk'

export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 125 100" className={className} aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d={MARK} />
      <path className="fill-pixel" d={MARK_DOT} />
    </svg>
  )
}

export function PixelIcon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={className} aria-hidden="true">
      <path fill="currentColor" d={PIXEL_ICONS[name]} />
    </svg>
  )
}

export function Tex({ children, block = false }: { children: string; block?: boolean }) {
  const html = useMemo(() => katex.renderToString(children, { displayMode: block, throwOnError: false }), [children, block])
  return block
    ? <div className="tex-block" data-lenis-prevent-touch="" dangerouslySetInnerHTML={{ __html: html }} />
    : <span dangerouslySetInnerHTML={{ __html: html }} />
}

/** Aceita $fórmula$, `código` e *itálico* dentro de um parágrafo. */
export function RichText({ children }: { children: string }) {
  return children.split(/(\$[^$]+\$|`[^`]+`|\*[^*]+\*)/g).map((part, i) => {
    if (part.length > 2 && part.startsWith('$')) return <Tex key={i}>{part.slice(1, -1)}</Tex>
    if (part.length > 2 && part.startsWith('`')) return <code key={i} className="font-mono text-[0.92em] text-telemetry">{part.slice(1, -1)}</code>
    if (part.length > 2 && part.startsWith('*')) return <em key={i}>{part.slice(1, -1)}</em>
    return part
  })
}

const lit = (text: string) => text.split(/(\s+)/).map((word, i) => (word.trim() ? <span key={i} data-word>{word}</span> : word))

/** Separa as palavras para o GSAP acender uma a uma. [[trecho]] sublinha e ((trecho)) circula, com giz. */
export function Words({ children }: { children: string }) {
  return children.split(/(\[\[.+?\]\]|\(\(.+?\)\))/g).map((part, i) => {
    if (part.startsWith('[[')) return <ChalkMark key={i} kind="underline">{lit(part.slice(2, -2))}</ChalkMark>
    if (part.startsWith('((')) return <ChalkMark key={i} kind="circle">{lit(part.slice(2, -2))}</ChalkMark>
    return <span key={i}>{lit(part)}</span>
  })
}

/** O link se inclina na direção do cursor e volta com mola. */
export function MagneticLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const still = useReducedMotion()
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 })
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 })
  return (
    <motion.a
      ref={ref} href={href} target="_blank" rel="noreferrer" className={className} style={{ x, y }}
      onPointerMove={(e) => {
        if (still || e.pointerType !== 'mouse') return
        const r = ref.current!.getBoundingClientRect()
        x.set((e.clientX - r.left - r.width / 2) * 0.28)
        y.set((e.clientY - r.top - r.height / 2) * 0.4)
      }}
      onPointerLeave={() => { x.set(0); y.set(0) }}
    >
      {children}
    </motion.a>
  )
}
