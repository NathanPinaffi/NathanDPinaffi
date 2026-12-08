import { useLayoutEffect, useRef, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { gsap, prefersReducedMotion } from '../lib/motion'

/** Espaço em volta do botão para o pó voar, em px. */
const PAD = 90
const GRAIN = 5
const GREEN = '#3abd49'

interface Grain { x: number; y: number; dx: number; dy: number; delay: number; w: number; h: number; tint: string }

/**
 * Botão que vira pó de pixels a partir do ponto em que o cursor entra, e se recompõe quando ele sai.
 * A posição de cada grão depende só do progresso (0 inteiro, 1 em pó), então a volta é a ida ao contrário.
 */
export function SprayLink({ href, external = false, onClick, className = '', inner, children }: {
  href: string; external?: boolean; onClick?: (e: MouseEvent<HTMLAnchorElement>) => void
  /** Classes da caixa: posição na página. */
  className?: string
  /** Classes do conteúdo: altura, respiro e letra. */
  inner: string
  children: ReactNode
}) {
  const link = useRef<HTMLAnchorElement>(null)
  const fill = useRef<HTMLSpanElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const dust = useRef({ p: 0, x: 0, y: 0, reach: 1, w: 0, h: 0, grains: [] as Grain[] })

  const paint = () => {
    const d = dust.current, el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx || !fill.current || !label.current) return
    ctx.clearRect(0, 0, el.width, el.height)
    const whole = d.p <= 0.001
    fill.current.style.opacity = whole ? '1' : '0'
    // O texto escuro some junto com o verde, no mesmo raio, e revela o texto verde de baixo.
    const r = ((d.p - 0.05) / 0.5) * d.reach
    const mask = whole ? 'none' : `radial-gradient(circle at ${d.x}px ${d.y}px, transparent ${Math.max(0, r - 4)}px, #000 ${Math.max(0, r + 4)}px)`
    label.current.style.maskImage = mask
    label.current.style.visibility = d.p >= 0.999 ? 'hidden' : 'visible'
    if (whole) return
    for (const g of d.grains) {
      const age = (d.p - g.delay) / 0.4
      if (age >= 1) continue
      const k = Math.max(0, age), out = 1 - (1 - k) * (1 - k)
      const left = 1 - k * k
      ctx.globalAlpha = 1 - k * k * k
      ctx.fillStyle = k > 0 ? g.tint : GREEN
      ctx.fillRect(PAD + g.x + g.dx * out + (g.w * (1 - left)) / 2, PAD + g.y + g.dy * out - 14 * k * k, g.w * left, g.h * left)
    }
    ctx.globalAlpha = 1
  }

  const prepare = (x: number, y: number) => {
    const d = dust.current, el = canvas.current!, ratio = Math.min(2, window.devicePixelRatio || 1)
    const w = link.current!.offsetWidth, h = link.current!.offsetHeight
    el.width = (w + PAD * 2) * ratio
    el.height = (h + PAD * 2) * ratio
    el.getContext('2d')!.scale(ratio, ratio)
    Object.assign(d, { x, y, w, h, reach: Math.hypot(Math.max(x, w - x), Math.max(y, h - y)), grains: [] })
    // Um número inteiro de grãos em cada lado, para não sobrar uma tira na borda.
    const cols = Math.round(w / GRAIN), rows = Math.round(h / GRAIN), gw = w / cols, gh = h / rows
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const gx = Math.round(col * gw), gy = Math.round(row * gh)
        const ax = gx - x, ay = gy - y, far = Math.hypot(ax, ay) || 1
        const push = 22 + Math.random() * 60, turn = (Math.random() - 0.5) * 1.5
        const angle = Math.atan2(ay, ax) + turn
        d.grains.push({
          x: gx, y: gy, w: Math.round((col + 1) * gw) - gx, h: Math.round((row + 1) * gh) - gy,
          dx: Math.cos(angle) * push, dy: Math.sin(angle) * push * 0.9,
          delay: (far / d.reach) * 0.5 + Math.random() * 0.1,
          tint: Math.random() < 0.22 ? '#afffb6' : GREEN,
        })
      }
    }
  }

  const go = (p: number) => {
    gsap.to(dust.current, { p, duration: prefersReducedMotion() ? 0 : p ? 1.4 : 0.9, ease: p ? 'sine.out' : 'sine.inOut', overwrite: true, onUpdate: paint, onComplete: paint })
  }
  const start = (x: number, y: number) => {
    // Se a pessoa volta no meio do caminho, o mesmo pó continua de onde está.
    if (dust.current.p <= 0.001) prepare(x, y)
    go(1)
  }

  useLayoutEffect(() => {
    const d = dust.current
    return () => { gsap.killTweensOf(d) }
  }, [])

  const enter = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const box = link.current!.getBoundingClientRect()
    start(e.clientX - box.left, e.clientY - box.top)
  }

  return (
    <motion.a
      ref={link} href={href} onClick={onClick} whileTap={{ scale: 0.97 }}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      onPointerEnter={enter} onPointerLeave={(e: PointerEvent) => { if (e.pointerType === 'mouse') go(0) }}
      onFocus={() => { if (link.current!.matches(':focus-visible')) start(link.current!.offsetWidth / 2, link.current!.offsetHeight / 2) }}
      onBlur={() => go(0)}
      className={`relative isolate inline-flex font-pixel tracking-wide uppercase ${className}`}
    >
      <span aria-hidden="true" className="absolute inset-0 border-2 border-pixel bg-obsidian/75" />
      <span className={`relative inline-flex items-center justify-center text-pixel ${inner}`}>{children}</span>
      <span ref={fill} aria-hidden="true" className="absolute inset-0 bg-pixel" />
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute max-w-none" style={{ left: -PAD, top: -PAD, width: `calc(100% + ${PAD * 2}px)`, height: `calc(100% + ${PAD * 2}px)` }} />
      <span ref={label} aria-hidden="true" className={`absolute inset-0 inline-flex items-center justify-center text-obsidian ${inner}`}>{children}</span>
    </motion.a>
  )
}
