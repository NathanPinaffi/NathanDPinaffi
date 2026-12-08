import { useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib/motion'
import type { IconName } from '../lib/shapes'
import { stage } from '../lib/stage'
import { PixelIcon } from './Primitives'

export interface Floating {
  icon?: IconName
  /** Dado de vinte faces em vidro. */
  die?: boolean
  x: string
  y: string
  size: number
  /** Positivo sobe mais rápido que a página (perto). Negativo fica para trás (longe). */
  depth: number
  blur?: number
  tone?: string
  /** Aparece também no celular. */
  mobile?: boolean
}

/** Objetos em planos diferentes: cada um responde à rolagem e ao cursor na sua distância. */
export function FloatingObjects({ items }: { items: Floating[] }) {
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const context = gsap.context(() => {
      root.current!.querySelectorAll<HTMLElement>('[data-depth]').forEach((el) => {
        const depth = Number(el.dataset.depth)
        gsap.fromTo(el, { yPercent: 0, y: () => innerHeight * depth, rotate: depth * -24 }, {
          y: () => -innerHeight * depth, rotate: depth * 24, ease: 'none',
          scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true },
        })
      })
    }, root)
    return () => context.revert()
  }, [])
  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 overflow-x-clip">
      {items.map((o, i) => (
        <div key={i} className={`absolute ${o.mobile ? '' : 'hidden lg:block'}`} style={{ left: o.x, top: o.y }}>
          <div data-depth={o.depth} style={{ filter: o.blur ? `blur(${o.blur}px)` : undefined }}>
            <div className="cursor-drift" style={{ '--d': o.depth * 46 } as React.CSSProperties}>
              <div className="bob" style={{ animationDelay: `${-i * 1.7}s` }}>
                {o.die ? <GlassDie size={o.size} /> : <div style={{ width: o.size }} className={o.tone ?? 'text-pixel'}><PixelIcon name={o.icon!} className="w-full" /></div>}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ---------- Icosaedro ---------- */

const PHI = (1 + Math.sqrt(5)) / 2
const VERTS = [[-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0], [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI], [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1]]
const FACES = VERTS.flatMap((_, a) => VERTS.flatMap((_, b) => VERTS.flatMap((_, c) => {
  if (!(a < b && b < c)) return []
  const near = (i: number, j: number) => Math.abs(Math.hypot(...VERTS[i].map((n, k) => n - VERTS[j][k])) - 2) < 0.01
  return near(a, b) && near(b, c) && near(a, c) ? [[a, b, c]] : []
})))

/** Gira com o tempo e com a rolagem. As faces recebem luz como vidro. */
export function GlassDie({ size }: { size: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const el = ref.current!
    const ctx = el.getContext('2d')!
    const still = prefersReducedMotion()
    let visible = true
    const observer = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    observer.observe(el)
    let last = ''
    const draw = () => {
      if (!visible) return
      const spin = still ? 0 : scrollY * 0.0022
      const ay = stage.time * 0.25 + spin, ax = 0.4 + stage.time * 0.14 + spin * 0.6
      const color = getComputedStyle(document.documentElement).getPropertyValue('--glow')
      const key = `${ay.toFixed(4)}${color}`
      if (key === last) return
      last = key
      const pts = VERTS.map(([x, y, z]) => {
        const x1 = x * Math.cos(ay) + z * Math.sin(ay), z1 = -x * Math.sin(ay) + z * Math.cos(ay)
        return [x1, y * Math.cos(ax) - z1 * Math.sin(ax), y * Math.sin(ax) + z1 * Math.cos(ax)]
      })
      ctx.setTransform(2, 0, 0, 2, 0, 0)
      ctx.clearRect(0, 0, size, size)
      ctx.lineJoin = 'round'
      const r = size * 0.235
      FACES.map((f) => {
        const [a, b, c] = f.map((i) => pts[i])
        const m = [0, 1, 2].map((k) => (a[k] + b[k] + c[k]) / 3)
        return { p: [a, b, c], n: m.map((v) => v / 1.512) }
      }).sort((p, q) => p.n[2] - q.n[2]).forEach(({ p, n }) => {
        const front = n[2] > 0
        const light = Math.max(0, n[0] * -0.45 + n[1] * -0.65 + n[2] * 0.6)
        ctx.beginPath()
        p.forEach(([x, y, z], i) => { const k = r / (1 - z * 0.06); i ? ctx.lineTo(size / 2 + x * k, size / 2 + y * k) : ctx.moveTo(size / 2 + x * k, size / 2 + y * k) })
        ctx.closePath()
        ctx.fillStyle = front ? `rgb(${light > 0.8 ? '233 255 236' : color} / ${0.05 + light ** 2 * 0.42})` : `rgb(${color} / 0.05)`
        ctx.fill()
        ctx.strokeStyle = front ? `rgb(233 255 236 / ${0.3 + light * 0.5})` : `rgb(${color} / 0.25)`
        ctx.lineWidth = front ? 1.4 : 0.8
        ctx.stroke()
      })
    }
    gsap.ticker.add(draw)
    return () => { gsap.ticker.remove(draw); observer.disconnect() }
  }, [size])
  return <canvas ref={ref} width={size * 2} height={size * 2} style={{ width: size, height: size }} />
}
