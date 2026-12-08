import { useLayoutEffect, useRef } from 'react'
import { CALCULATIONS, writeLines, type Stroke } from '../canvas/chalk'
import { gsap, prefersReducedMotion } from '../lib/motion'
import { stage } from '../lib/stage'

/** Lugares da lousa: posição (fração da tela), altura da letra, opacidade, paralaxe e inclinação. */
const WIDE = [
  { x: 0.435, y: 0.13, size: 25, a: 0.58, depth: 0.42, rot: 1.5 },
  { x: 0.77, y: 0.14, size: 26, a: 0.58, depth: 0.26, rot: -1.5 },
  { x: 0.74, y: 0.76, size: 30, a: 0.57, depth: 0.55, rot: 2 },
  { x: 0.435, y: 0.6, size: 36, a: 0.45, depth: 0.1, rot: -3 },
]
const NARROW = [
  { x: 0.4, y: 0.5, size: 19, a: 0.47, depth: 0.4, rot: 2 },
  { x: 0.08, y: 0.76, size: 21, a: 0.45, depth: 0.12, rot: -1 },
]
const PEN_SPEED = 250 // unidades da letra por segundo
const HOLD = 7

interface Board {
  el: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  scene: number
  calc: number
  phase: 'wait' | 'write' | 'hold' | 'erase'
  clock: number
  strokes: Stroke[]
  /** Risco e ponto em que o giz está. */
  at: [number, number]
  w: number
  h: number
  k: number
}

/** O fundo é uma lousa: contas do assunto em tela são escritas, ficam um tempo e são apagadas. */
export function ChalkCalculations() {
  const root = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const still = prefersReducedMotion()
    let slots = WIDE, boards: Board[] = [], middles: number[] = [], previous = 0, lastWidth = 0

    const measure = () => {
      const marks = [...document.querySelectorAll<HTMLElement>('[data-scene]')].map((el) => el.getBoundingClientRect().top + scrollY)
      const edges = [0, ...marks, document.documentElement.scrollHeight]
      middles = edges.slice(1).map((end, i) => (edges[i] + end) / 2 - innerHeight / 2)
    }

    const start = (b: Board, slot: number, scene: number) => {
      const pool = CALCULATIONS[scene]
      const used = boards.filter((o) => o !== b && o.scene === scene && o.phase !== 'wait').map((o) => o.calc)
      let next = b.scene === scene ? b.calc + 1 : slot
      for (let n = 0; n < pool.length && used.includes(next % pool.length); n++) next++
      b.scene = scene
      b.calc = next % pool.length
      const crowded = slots === NARROW && scene >= CALCULATIONS.length - 2 && slot > 0 // no caderno e no rodapé do celular, só uma
      const labels = slots === WIDE && scene === 4 && slot === 1 // ali ficam os nomes das universidades no globo
      if (crowded || labels || used.includes(b.calc)) { b.phase = 'wait'; b.clock = -4; return } // há mais lugares que contas
      const comma = document.documentElement.lang.startsWith('pt') ? ',' : '.'
      const text = writeLines(pool[b.calc].map((l) => l.replace(/#/g, comma)))
      const s = slots[slot]
      const room = innerWidth * (slots === WIDE ? Math.min(0.3, 0.98 - s.x) : 0.97 - s.x)
      b.k = Math.min(s.size / 21, room / text.w)
      const dpr = Math.min(devicePixelRatio || 1, 2)
      b.w = text.w * b.k; b.h = text.h * b.k
      b.el.width = b.w * dpr; b.el.height = b.h * dpr
      b.el.style.width = `${b.w}px`; b.el.style.height = `${b.h}px`
      b.ctx.setTransform(dpr * b.k, 0, 0, dpr * b.k, 0, 0)
      b.ctx.strokeStyle = '#e4f2e6'
      b.ctx.lineCap = b.ctx.lineJoin = 'round'
      b.strokes = text.strokes
      b.at = [0, 0]
      b.phase = 'write'
      b.clock = 0
    }

    const write = (b: Board, budget: number) => {
      const c = b.ctx
      while (budget > 0 && b.at[0] < b.strokes.length) {
        const s = b.strokes[b.at[0]]
        const p = b.at[1]
        if (p + 3 >= s.length) { b.at = [b.at[0] + 1, 0]; budget -= 5; continue }
        const [x0, y0, x1, y1] = [s[p], s[p + 1], s[p + 2], s[p + 3]]
        // O giz falha: cada trecho tem pressão e grão próprios.
        c.globalAlpha = 0.72 + Math.random() * 0.28
        c.lineWidth = 1.55 + Math.random() * 0.6
        c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 + 0.01, y1); c.stroke()
        c.globalAlpha = 0.35
        c.fillStyle = '#e4f2e6'
        c.fillRect(x1 + (Math.random() - 0.5) * 5, y1 + (Math.random() - 0.5) * 5, 0.7, 0.7)
        budget -= Math.hypot(x1 - x0, y1 - y0) + 0.5
        b.at[1] += 2
      }
      return b.at[0] >= b.strokes.length
    }

    /** Apagador em zigue-zague, que deixa um pouco de pó. */
    const erase = (b: Board, from: number, to: number) => {
      const c = b.ctx, w = b.w / b.k, h = b.h / b.k
      const rows = Math.max(2, Math.ceil(h / 30))
      const point = (t: number) => { const r = Math.min(rows - 1, Math.floor(t * rows)), f = t * rows - r; return [r % 2 ? w * (1 - f) : w * f, (r + 0.5) * (h / rows)] }
      c.save()
      c.globalCompositeOperation = 'destination-out'
      c.globalAlpha = 0.85
      c.lineWidth = (h / rows) * 1.35
      c.beginPath()
      for (let n = 0; n <= 6; n++) { const [x, y] = point(Math.min(0.999, from + ((to - from) * n) / 6)); n ? c.lineTo(x, y) : c.moveTo(x, y) }
      c.stroke()
      c.restore()
    }

    const build = () => {
      slots = innerWidth < 1024 ? NARROW : WIDE
      root.current!.replaceChildren()
      boards = slots.map((s, i) => {
        const el = document.createElement('canvas')
        el.width = el.height = 1
        el.className = 'absolute left-0 top-0 will-change-transform'
        el.style.opacity = String(s.a)
        root.current!.append(el)
        return { el, ctx: el.getContext('2d')!, scene: -1, calc: -1, phase: 'wait', clock: -i * 0.7, strokes: [], at: [0, 0], w: 0, h: 0, k: 1 }
      })
      measure()
    }

    const tick = () => {
      const dt = Math.min(0.05, Math.max(0, stage.time - previous))
      previous = stage.time
      const scene = Math.min(CALCULATIONS.length - 1, Math.round(stage.scene))
      boards.forEach((b, i) => {
        const s = slots[i]
        if (still || stage.paused) {
          // Sem animação, a conta do assunto aparece inteira.
          if (b.scene !== scene) { start(b, i, scene); if (b.phase === 'write') { write(b, Infinity); b.phase = 'hold' } else b.ctx.clearRect(0, 0, 9999, 9999) }
        } else {
          b.clock += dt
          if (b.scene !== scene && (b.phase === 'write' || b.phase === 'hold')) { b.phase = 'erase'; b.clock = 0 }
          if (b.phase === 'wait' && b.clock > 0) start(b, i, scene)
          else if (b.phase === 'write') { if (write(b, PEN_SPEED * dt)) { b.phase = 'hold'; b.clock = -i * 0.8 } }
          else if (b.phase === 'hold' && b.clock > HOLD) { b.phase = 'erase'; b.clock = 0 }
          else if (b.phase === 'erase') {
            const length = 0.8
            erase(b, Math.max(0, b.clock - dt) / length, Math.min(1, b.clock / length))
            if (b.clock >= length) { b.ctx.clearRect(0, 0, 9999, 9999); b.phase = 'wait'; b.clock = b.scene === scene ? -1.6 : -0.25 - i * 0.12 }
          }
        }
        const drift = still ? 0 : (scrollY - (middles[Math.max(0, b.scene)] ?? 0)) * -s.depth * 0.6
        b.el.style.transform = `translate3d(${(s.x * innerWidth).toFixed(1)}px, ${(s.y * innerHeight + drift - (s.y > 0.7 ? b.h * 0.4 : 0)).toFixed(1)}px, 0) rotate(${s.rot}deg)`
      })
    }

    const onResize = () => { if (innerWidth !== lastWidth) { lastWidth = innerWidth; build() } else measure() }
    lastWidth = innerWidth
    build()
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    gsap.ticker.add(tick)
    window.addEventListener('resize', onResize)
    return () => { gsap.ticker.remove(tick); window.removeEventListener('resize', onResize); observer.disconnect() }
  }, [])

  return <div ref={root} aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden" />
}
