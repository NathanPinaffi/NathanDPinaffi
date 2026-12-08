import { useLayoutEffect, useRef } from 'react'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/motion'
import { universities } from '../data/portfolioContent'
import { PIXEL_ICONS, type IconName } from '../lib/shapes'
import { stage } from '../lib/stage'
import {
  LINES, POINTS, blochAngles, blochLabel, campusPoint, createFrame, edgePoint, flightPoint, nodes, orbitPoint, orbitRadius, scenes,
  type View,
} from '../canvas/scenes'

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const smooth = (n: number) => n * n * (3 - 2 * n)
const mix = (a: number, b: number, k: number) => a + (b - a) * k
/** Pontos por traço: cada trecho tem cor e profundidade próprias. */
const STEP = 4

/** Ícones da identidade em órbita do retrato. */
const SATELLITES: { icon: IconName; orbit: number; phase: number; color: string }[] = [
  { icon: 'cat', orbit: 2, phase: 0.2, color: '#3abd49' },
  { icon: 'rocket', orbit: 2, phase: 2.3, color: '#e9ede8' },
  { icon: 'potion', orbit: 2, phase: 4.4, color: '#afffb6' },
  { icon: 'heart', orbit: 4, phase: 1.2, color: '#3abd49' },
  { icon: 'gamepad', orbit: 4, phase: 3.3, color: '#e9ede8' },
  { icon: 'key', orbit: 4, phase: 5.4, color: '#afffb6' },
  { icon: 'integral', orbit: 6, phase: 0.5, color: '#e9ede8' },
  { icon: 'floppy', orbit: 6, phase: 2.6, color: '#3abd49' },
  { icon: 'bolt', orbit: 6, phase: 4.7, color: '#afffb6' },
]

/** Estrelas em pixel, em três distâncias. */
const STARS = Array.from({ length: 150 }, (_, i) => {
  const r = (n: number) => { const v = Math.sin((i + 1) * n) * 43758.5453; return v - Math.floor(v) }
  const layer = i % 3
  return { x: r(12.9898), y: r(78.233), size: 1 + layer, speed: [0.04, 0.12, 0.28][layer], blink: r(39.425) * 6.28 }
})

/**
 * Fundo único da página. Cada elemento [data-scene="n"] puxa o cenário da forma
 * n-1 para a forma n enquanto entra na tela, com scrub do ScrollTrigger.
 */
export function ContinuousCanvas() {
  const root = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLCanvasElement>(null)
  const front = useRef<HTMLCanvasElement>(null)

  useLayoutEffect(() => {
    const still = prefersReducedMotion()
    stage.time = 0
    const b = back.current!.getContext('2d')!
    const f = front.current!.getContext('2d')!
    const from = createFrame()
    const to = createFrame()
    const steps = scenes.map(() => ({ v: 0 }))
    const story = { opening: 0, flight: still ? 1 : 0 }
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
    let w = 0, h = 0, dpr = 1, small = false, lastKey = ''
    let portrait: HTMLElement | null = null
    let before = 0
    let settle = 0
    let chosen: string | undefined
    let drift = ''
    const sprites = SATELLITES.map(({ icon, color }) => {
      const c = document.createElement('canvas')
      c.width = c.height = 12
      const g = c.getContext('2d')!
      g.fillStyle = color
      g.fill(new Path2D(PIXEL_ICONS[icon]))
      return c
    })

    const resize = () => {
      w = window.innerWidth; h = window.innerHeight; small = w < 1024
      dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75)
      for (const c of [back.current!, front.current!]) { c.width = w * dpr; c.height = h * dpr }
      pointer.x = pointer.tx = w * 0.4; pointer.y = pointer.ty = h * 0.35
      lastKey = ''
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      pointer.tx = e.clientX; pointer.ty = e.clientY
      // Reflexo do vidro sob o cursor.
      const glass = (e.target as Element).closest?.<HTMLElement>('.glass')
      if (!glass) return
      const r = glass.getBoundingClientRect()
      glass.style.setProperty('--x', `${e.clientX - r.left}px`)
      glass.style.setProperty('--y', `${e.clientY - r.top}px`)
    }

    const context = gsap.context(() => {
      const scrub = still ? true : 0.8
      document.querySelectorAll<HTMLElement>('[data-scene]').forEach((el) => {
        gsap.to(steps[Number(el.dataset.scene)], {
          v: 1, ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 95%', end: el.dataset.sceneEnd ?? 'top 35%', scrub },
        })
      })
      gsap.to(story, { opening: 1, ease: 'none', scrollTrigger: { trigger: document.getElementById('opening'), start: 'top top', end: 'bottom bottom', scrub } })
      if (!still) gsap.to(story, { flight: 1, ease: 'none', scrollTrigger: { trigger: document.getElementById('horizonte'), start: 'top 45%', endTrigger: document.getElementById('universidades'), end: 'top 55%', scrub } })
      gsap.to(root.current, { '--grid-y': '-320px', ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub } })
    }, root)

    const viewFor = (scene: number, t: number): View => {
      const v: View = {
        t, width: w, height: h,
        cx: small ? w * 0.5 : w * 0.72, cy: small ? h * 0.36 : h * 0.52,
        u: small ? Math.min(w * 0.4, h * 0.26) : Math.min(w * 0.2, h * 0.37),
        px: pointer.x, py: pointer.y,
        mx: (pointer.x / w) * 2 - 1, my: (pointer.y / h) * 2 - 1,
        opening: story.opening, flight: story.flight,
      }
      if (scene === 0) {
        portrait ??= document.getElementById('portrait')
        const r = portrait?.getBoundingClientRect()
        if (r) { v.cx = r.left + r.width / 2; v.cy = r.top + r.height * 0.5; v.u = r.height * 0.46 }
      }
      if (scene === 6) { v.cx = w / 2; v.cy = h * (small ? 0.42 : 0.46); v.u = Math.min(w * 0.52, h * 0.42) }
      return v
    }

    const square = (c: CanvasRenderingContext2D, x: number, y: number, s: number) => c.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s)

    const render = (time: number) => {
      if (!stage.paused && !still) stage.time += Math.min(0.1, time - before)
      before = time
      const t = still ? 2 : stage.time
      let s = steps.reduce((sum, p, i) => sum + (i ? p.v : 0), 0)
      if (still) s = Math.round(s)
      stage.scene = s
      const i = Math.min(scenes.length - 1, Math.floor(s))
      const k = s - i
      const next = Math.min(scenes.length - 1, i + 1)
      pointer.x += (pointer.tx - pointer.x) * 0.06
      pointer.y += (pointer.ty - pointer.y) * 0.06

      const key = still ? `${s}|${scrollY}|${stage.campus?.name}|${Math.ceil(settle)}` : ''
      settle = stage.campus?.name === chosen ? Math.max(0, settle - 1) : 70 // quadros até a rota chegar
      chosen = stage.campus?.name
      if (still && key === lastKey) return
      lastKey = key

      const va = viewFor(i, t), vb = viewFor(next, t)
      const A = scenes[i], B = scenes[next]
      A.draw(from, va)
      if (k > 0) B.draw(to, vb)

      for (const c of [b, f]) { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); c.globalAlpha = 1; c.lineCap = 'butt'; c.lineJoin = 'round' }

      const sky = 0.3 + 0.55 * Math.max(clamp(1 - s), clamp(1 - Math.abs(s - 4)))
      for (const star of STARS) {
        const y = ((((star.y * (h + 20) - (still ? 0 : scrollY) * star.speed) % (h + 20)) + h + 20) % (h + 20)) - 10
        b.fillStyle = `rgb(222 240 226 / ${(sky * (0.35 + 0.3 * Math.sin(t * 1.3 + star.blink))).toFixed(3)})`
        square(b, star.x * w - (pointer.x / w - 0.5) * star.speed * 90, y, star.size)
      }

      const fog = mix(A.fog, B.fog, k), depth = mix(A.depth, B.depth, k)
      const dim = small && s > 0.9 && s < 5.5 ? 0.85 : 1
      const color = (c: number) => {
        const ch = (n: number) => Math.round(mix(mix(A.colors[0][n], A.colors[1][n], c), mix(B.colors[0][n], B.colors[1][n], c), k))
        return `${ch(0)} ${ch(1)} ${ch(2)}`
      }

      for (let l = 0; l < LINES; l++) {
        // Cada linha parte um pouco depois da anterior: a forma se desfia, não salta.
        const e = k > 0 ? smooth(clamp(k * 1.6 - (l / LINES) * 0.6)) : 0
        const alpha = mix(from.a[l], to.a[l], e) * dim
        const width = mix(from.w[l], to.w[l], e)
        if (alpha < 0.01) continue
        const dashed = i === 4 && l === 46 && k < 0.3
        // Traços grossos vão inteiros, sem emendas visíveis.
        const step = width > 3 && e > 0.98 || width > 3 && k === 0 ? POINTS : STEP
        for (let p = 0; p < POINTS - 1; p += step) {
          const o = l * POINTS + p
          const z = mix(from.z[o], to.z[o], e)
          const shade = 1 - fog * (1 - clamp(z * depth + 0.5))
          if (shade * alpha < 0.012) continue
          const c = s < 1 && z > 0 ? f : b
          c.strokeStyle = `rgb(${color(mix(from.c[o], to.c[o], e))} / ${(alpha * shade).toFixed(3)})`
          c.lineWidth = width
          c.setLineDash(dashed ? [2, 5] : [])
          c.beginPath()
          for (let q = 0; q <= step && p + q < POINTS; q++) {
            const j = o + q
            const x = mix(from.x[j], to.x[j], e), y = mix(from.y[j], to.y[j], e)
            q ? c.lineTo(x, y) : c.moveTo(x, y)
          }
          c.stroke()
        }
      }
      b.setLineDash([])

      const presence = (n: number) => smooth(clamp(1 - Math.abs(s - n) * 2.4))

      let on = presence(0)
      if (on > 0.01) {
        SATELLITES.forEach((sat, n) => {
          const speed = 0.36 * orbitRadius(sat.orbit) ** -1.5 // terceira lei de Kepler
          const angle = t * speed + sat.phase + story.opening * 1.6
          for (let trail = 5; trail > 0; trail--) {
            const q = orbitPoint(va, sat.orbit, angle - 0.07 - trail * 0.045)
            const c = q.z > 0 ? f : b
            c.globalAlpha = on * (1 - trail / 6) * 0.7
            c.fillStyle = sat.color
            square(c, q.x, q.y, 4)
          }
          const q = orbitPoint(va, sat.orbit, angle)
          const c = q.z > 0 ? f : b
          const size = Math.round(Math.max(24, va.u * 0.15) * (1 + q.z * 0.28))
          c.globalAlpha = on * (0.72 + q.z * 0.28)
          c.imageSmoothingEnabled = false
          c.shadowColor = 'rgb(58 189 73 / 0.9)'
          c.shadowBlur = q.z > 0 ? 16 : 0
          c.drawImage(sprites[n], Math.round(q.x - size / 2), Math.round(q.y - size / 2 + Math.sin(t * 1.4 + n) * 4), size, size)
          c.shadowBlur = 0
          b.globalAlpha = f.globalAlpha = 1
        })
      }
      on = presence(1)
      if (on > 0.01) {
        const v = i === 1 ? va : vb
        nodes.forEach((n, j) => {
          const x = v.cx + n.x * v.u + v.mx * 10, y = v.cy + n.y * v.u + v.my * 10
          b.fillStyle = `rgb(7 8 11 / ${on})`; square(b, x, y, 14)
          b.fillStyle = `rgb(${color(n.col / 4)} / ${on * (0.55 + 0.45 * Math.sin(t * 1.6 + j * 1.3))})`; square(b, x, y, 10)
        })
        for (let l = 0; l < LINES; l += 3) {
          const q = edgePoint(v, l, (t * 0.28 + l * 0.137) % 1)
          b.fillStyle = `rgb(233 237 232 / ${on})`; square(b, q.x, q.y, 4)
        }
      }
      on = presence(3)
      if (on > 0.01) {
        const v = i === 3 ? va : vb
        const { theta, phi } = blochAngles(t)
        const tip = blochLabel(v, Math.sin(theta) * Math.cos(phi), Math.cos(theta), Math.sin(theta) * Math.sin(phi))
        b.fillStyle = `rgb(233 237 232 / ${on})`
        square(b, tip.x, tip.y, 12)
        b.font = '500 18px "JetBrains Mono", monospace'
        b.textAlign = 'center'
        const zero = blochLabel(v, 0, 1.27, 0), one = blochLabel(v, 0, -1.3, 0)
        b.fillText('|0⟩', zero.x, zero.y + 6); b.fillText('|1⟩', one.x, one.y + 6)
        b.fillText('|ψ⟩', tip.x + 30, tip.y - 10)
      }
      on = presence(4)
      if (on > 0.01) {
        const v = i === 4 ? va : vb
        const home = flightPoint(v, 0), goal = flightPoint(v, 1), now = flightPoint(v, v.flight)
        b.fillStyle = `rgb(58 189 73 / ${on})`; square(b, home.x, home.y, 11)
        const pulse = (t * 0.5) % 1
        b.strokeStyle = `rgb(175 255 182 / ${on * (1 - pulse)})`; b.lineWidth = 1.5
        const r = 14 + pulse * 34
        b.strokeRect(goal.x - r / 2, goal.y - r / 2, r, r)
        b.strokeStyle = `rgb(175 255 182 / ${on})`; b.strokeRect(goal.x - 6, goal.y - 6, 12, 12)
        b.fillStyle = `rgb(175 255 182 / ${on * 0.9})`
        const campuses = universities.map((u, n) => ({ name: u.name, n: n + 1, ...campusPoint(v, n) }))
        campuses.forEach((q) => square(b, q.x, q.y, 5))
        if (!small) {
          // Nomes no oceano, ligados a cada campus, porque seis deles ficam quase no mesmo ponto do globo.
          b.font = '500 13px "JetBrains Mono", monospace'; b.lineJoin = 'round'
          const coast = campuses.filter((q) => q.name !== 'Reed College').sort((p, q) => p.y - q.y)
          const edge = Math.max(...coast.map((q) => q.x)) + 58
          const label = (text: string, x: number, y: number, align: CanvasTextAlign) => {
            b.textAlign = align; b.lineWidth = 5; b.strokeStyle = `rgb(7 8 11 / ${on * 0.9})`; b.strokeText(text, x, y + 4)
            b.fillStyle = `rgb(233 237 232 / ${on})`; b.fillText(text, x, y + 4)
          }
          const thread = (x0: number, y0: number, x1: number, y1: number) => { b.strokeStyle = `rgb(175 255 182 / ${on * 0.55})`; b.lineWidth = 1; b.beginPath(); b.moveTo(x0, y0); b.lineTo(x1, y1); b.stroke() }
          coast.forEach((q, n) => {
            const far = q.name === 'Stetson'
            const y = Math.max(far ? q.y : 0, coast[0].y - 44 + n * 21 + (far ? 8 : 0))
            thread(q.x + 3, q.y, edge - 6, y); label(`${q.n} ${q.name}`, edge, y, 'left')
          })
          const reed = campuses.find((q) => q.name === 'Reed College')
          if (reed) { thread(reed.x - 3, reed.y, reed.x - 26, reed.y - 22); label(`${reed.n} ${reed.name}`, reed.x - 30, reed.y - 24, 'right') }
        }
        b.fillStyle = `rgb(233 237 232 / ${on})`; square(b, now.x, now.y, 8)
        b.font = '500 14px "JetBrains Mono", monospace'; b.textAlign = 'left'
        b.lineWidth = 5; b.lineJoin = 'round'; b.strokeStyle = `rgb(7 8 11 / ${on * 0.9})`
        b.strokeText('Campinas', home.x + 14, home.y + 5); b.fillText('Campinas', home.x + 14, home.y + 5)
        if (stage.campus && small) { b.strokeText(stage.campus.name, goal.x + 18, goal.y - 8); b.fillText(stage.campus.name, goal.x + 18, goal.y - 8) }
      }

      const light = color(i === 5 ? 0 : 0.5)
      root.current!.style.setProperty('--glow', light)
      const pointerKey = `${((pointer.x / w) * 2 - 1).toFixed(3)} ${((pointer.y / h) * 2 - 1).toFixed(3)} ${light}`
      if (pointerKey !== drift) {
        drift = pointerKey
        const css = document.documentElement.style
        const [mx, my] = pointerKey.split(' ')
        css.setProperty('--mx', still ? '0' : mx)
        css.setProperty('--my', still ? '0' : my)
        css.setProperty('--glow', light)
        // O giz é a luz da cena clareada, para o risco ter sempre contraste.
        css.setProperty('--chalk', light.split(' ').map((n) => Math.round(mix(Number(n), 255, 0.45))).join(' '))
      }
      root.current!.style.setProperty('--ga', (0.2 + 0.36 * clamp(1 - s)).toFixed(2))
      root.current!.style.setProperty('--gx', `${mix(va.cx, vb.cx, k).toFixed(0)}px`)
      root.current!.style.setProperty('--gy', `${mix(va.cy, vb.cy, k).toFixed(0)}px`)
    }

    resize()
    gsap.ticker.add(render)
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    return () => {
      gsap.ticker.remove(render)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      context.revert()
    }
  }, [])

  return (
    <div ref={root} aria-hidden="true">
      <div className="cartesian pointer-events-none fixed inset-0" />
      <div
        className="pointer-events-none fixed inset-0"
        style={{ background: 'radial-gradient(circle at var(--gx, 72%) var(--gy, 50%), rgb(var(--glow) / var(--ga, 0.2)), rgb(var(--glow) / 0.07) 26%, transparent 50%)' }}
      />
      <canvas ref={back} className="pointer-events-none fixed inset-0 h-full w-full" />
      <canvas ref={front} className="pointer-events-none fixed inset-0 z-10 h-full w-full" />
    </div>
  )
}
