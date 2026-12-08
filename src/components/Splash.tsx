import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import glyphs from '../data/strokeGlyphs.json'
import { gsap, prefersReducedMotion } from '../lib/motion'
import { MARK, MARK_DOT } from '../lib/shapes'
import { lockScroll } from '../lib/smoothScroll'

const DARK = '#07100a', CHALK = '#e9ede8', PIXEL = '#3abd49'

/** Roteiro, em segundos. É o final do motion do logo, desenhado ao vivo para ficar nítido em qualquer tela. */
const T = { write: 0.05, pixels: 0.8, refine: 1.95, dot: 2.2, flood: 3.0, exit: 4.75, end: 5.75 }

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const part = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
const ease = (k: number) => 1 - (1 - k) ** 3
const pop = (k: number) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2
const random = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v) }

type Glyph = [number, number[][]]

/** Letra manuscrita esticada para ocupar o lugar dela no símbolo (unidades de 125 x 100). */
function fit(char: 'N' | 'P', x0: number, x1: number): number[][] {
  const strokes = (glyphs as unknown as Record<string, Glyph>)[char][1]
  const xs = strokes.flatMap((s) => s.filter((_, i) => i % 2 === 0)), ys = strokes.flatMap((s) => s.filter((_, i) => i % 2))
  const left = Math.min(...xs), top = Math.min(...ys)
  const kx = (x1 - x0) / (Math.max(...xs) - left), ky = 92 / (Math.max(...ys) - top)
  return strokes.map((s) => s.map((n, i) => (i % 2 ? 4 + (n - top) * ky : x0 + (n - left) * kx)))
}

function createFilm(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  const ink = document.createElement('canvas')
  const pen = ink.getContext('2d')!
  const mark = new Path2D(MARK), dot = new Path2D(MARK_DOT)
  const hand = [...fit('N', 7, 70), ...fit('P', 72, 121)].map((s) => {
    const path = new Path2D()
    let length = 0
    path.moveTo(s[0], s[1])
    for (let i = 2; i < s.length; i += 2) {
      const last = i + 2 >= s.length
      if (last) path.lineTo(s[i], s[i + 1])
      else path.quadraticCurveTo(s[i], s[i + 1], (s[i] + s[i + 2]) / 2, (s[i + 1] + s[i + 3]) / 2)
      length += Math.hypot(s[i] - s[i - 2], s[i + 1] - s[i - 1])
    }
    return { path, length }
  })
  const total = hand.reduce((sum, s) => sum + s.length, 0)

  // Do pixel ao limite: a mesma forma em quadrados cada vez menores.
  const cells = new Map([10, 5, 2.5, 1.25].map((size) => {
    const list: [number, number][] = []
    for (let y = 0; y < 100; y += size) for (let x = 0; x < 130; x += size) if (ctx.isPointInPath(mark, x + size / 2, y + size / 2, 'evenodd')) list.push([x, y])
    return [size, list] as const
  }))

  const noise = document.createElement('canvas')
  noise.width = noise.height = 256
  {
    const n = noise.getContext('2d')!, image = n.createImageData(256, 256)
    for (let i = 0; i < 256 * 256; i++) { const r = random(i * 0.731); image.data[i * 4 + 3] = r > 0.8 ? 150 * r : r > 0.5 ? 55 * r : 0 }
    n.putImageData(image, 0, 0)
  }

  let w = 0, h = 0, dpr = 1, u = 1, ox = 0, oy = 0
  const resize = () => {
    w = innerWidth; h = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2)
    for (const c of [canvas, ink]) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr) }
    u = Math.min((w * 0.62) / 125, (h * 0.36) / 100)
    ox = w / 2 - 62.5 * u; oy = h / 2 - 50 * u
  }

  const drawLogo = (t: number, color: string, dotColor: string) => {
    ctx.save()
    ctx.translate(ox, oy); ctx.scale(u, u)
    if (t < T.refine) {
      cells.get(10)!.forEach(([x, y], i) => {
        const start = T.pixels + (x / 130) * 0.45 + random(i + 4) * 0.4
        const k = part(t, start, start + 0.26)
        if (!k) return
        const s = 10 * pop(k)
        ctx.fillStyle = k < 0.75 ? PIXEL : color
        ctx.fillRect(x + 5 - s / 2 - 0.2, y + 5 - s / 2 - 0.2, s + 0.4, s + 0.4)
      })
    } else {
      const size = [5, 2.5, 1.25][Math.floor((t - T.refine) / 0.13)]
      ctx.fillStyle = color
      if (size) for (const [x, y] of cells.get(size)!) ctx.fillRect(x - 0.15, y - 0.15, size + 0.3, size + 0.3)
      else ctx.fill(mark, 'evenodd')
    }
    // O quadrado do fim da demonstração: primeiro o contorno, depois cheio.
    const line = part(t, T.dot, T.dot + 0.32), full = T.dot + 0.36
    if (t >= full) {
      const k = 1 + 0.35 * Math.sin(Math.PI * part(t, full, full + 0.35))
      ctx.translate(115, 90); ctx.scale(k, k); ctx.translate(-115, -90)
      ctx.fillStyle = dotColor
      ctx.fill(dot)
    } else if (line) {
      ctx.strokeStyle = PIXEL; ctx.lineWidth = 2.4; ctx.setLineDash([80 * line, 80])
      ctx.stroke(dot)
    }
    ctx.restore()
  }

  const drawBoard = (t: number) => {
    ctx.fillStyle = DARK
    ctx.fillRect(0, 0, w, h)
    const glow = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.55)
    glow.addColorStop(0, `rgb(40 130 55 / ${0.26 + 0.1 * part(t, 0, T.flood)})`)
    glow.addColorStop(1, 'rgb(7 16 10 / 0)')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = 'rgb(175 255 182 / 0.05)'
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let x = (w / 2) % 60; x < w; x += 60) { ctx.moveTo(x, 0); ctx.lineTo(x, h) }
    for (let y = (t * 5) % 60; y < h; y += 60) { ctx.moveTo(0, y); ctx.lineTo(w, y) }
    ctx.stroke()

    const fade = 1 - part(t, T.pixels + 0.25, T.pixels + 0.9)
    if (!fade) return
    pen.setTransform(1, 0, 0, 1, 0, 0)
    pen.clearRect(0, 0, ink.width, ink.height)
    pen.setTransform(dpr * u, 0, 0, dpr * u, dpr * ox, dpr * oy)
    pen.strokeStyle = CHALK; pen.lineWidth = 6.6; pen.lineCap = pen.lineJoin = 'round'
    let left = total * part(t, T.write, T.pixels - 0.1)
    for (const s of hand) {
      if (left <= 0) break
      pen.setLineDash(left < s.length ? [left, 999] : [])
      pen.stroke(s.path)
      left -= s.length
    }
    pen.setTransform(1, 0, 0, 1, 0, 0)
    pen.globalCompositeOperation = 'destination-out'
    pen.fillStyle = pen.createPattern(noise, 'repeat')!
    pen.fillRect(0, 0, ink.width, ink.height)
    pen.globalCompositeOperation = 'source-over'
    ctx.save()
    ctx.globalAlpha = fade
    ctx.shadowColor = 'rgb(200 240 205 / 0.45)'; ctx.shadowBlur = 22 * dpr
    ctx.drawImage(ink, 0, 0, w, h)
    ctx.restore()
  }

  const drawGreen = (t: number) => {
    const fill = ctx.createLinearGradient(0, 0, w, h * 0.1)
    fill.addColorStop(0, PIXEL); fill.addColorStop(0.5, PIXEL); fill.addColorStop(1, '#22a033')
    ctx.fillStyle = fill
    ctx.fillRect(0, 0, w, h)
    drawLogo(t, '#000', '#000')
  }

  const render = (t: number) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    if (t < T.flood + 1) { drawBoard(t); drawLogo(t, CHALK, PIXEL) }
    if (t >= T.flood) {
      // O verde sai do quadrado e toma a tela em blocos.
      const cx = ox + 115 * u, cy = oy + 90 * u, size = Math.max(28, Math.min(60, w / 24))
      const reach = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy) * 1.15) + size * 3
      const radius = ease(part(t, T.flood, T.flood + 0.95)) * reach
      ctx.save()
      if (t < T.flood + 0.95) {
        const area = new Path2D()
        for (let i = Math.floor(-cx / size) - 1; cx + i * size < w + size; i++) {
          for (let j = Math.floor(-cy / size) - 1; cy + j * size < h + size; j++) {
            if (Math.hypot(i, j * 1.15) * size + random(i * 13 + j * 7) * size * 1.5 < radius) area.rect(Math.round(cx + (i - 0.5) * size), Math.round(cy + (j - 0.5) * size), Math.ceil(size), Math.ceil(size))
          }
        }
        ctx.clip(area)
      }
      drawGreen(t)
      ctx.restore()
    }
    if (t > T.exit) {
      // Saída em degraus, como o N do símbolo: cada coluna sobe um pouco depois da anterior.
      const columns = 10, width = w / columns
      for (let i = 0; i < columns; i++) {
        const k = Math.floor(part(t, T.exit + i * 0.045, T.exit + i * 0.045 + 0.58) * 10) / 10
        if (k) ctx.clearRect(Math.floor(i * width), h * (1 - k), Math.ceil(width) + 1, h * k + 1)
      }
    }
  }
  return { resize, render }
}

/** Abertura: o NP escrito a giz vira pixel, depois o logo, e o ∎ pinta a tela de verde. */
export function Splash() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [done, setDone] = useState(false)

  useLayoutEffect(() => {
    const el = canvas.current
    if (!el) return
    const film = createFilm(el)
    const still = prefersReducedMotion()
    const state = { t: still ? T.exit : 0 }
    const draw = () => film.render(state.t)
    const onResize = () => { film.resize(); draw() }
    onResize()
    document.getElementById('boot')?.remove()
    const tween = still
      ? gsap.to(el, { opacity: 0, duration: 0.3, delay: 1, onComplete: () => setDone(true) })
      : gsap.to(state, { t: T.end, duration: T.end, ease: 'none', onUpdate: draw, onComplete: () => setDone(true) })
    const skip = () => tween.timeScale(5)
    window.addEventListener('resize', onResize)
    window.addEventListener('keydown', skip)
    el.addEventListener('pointerdown', skip)
    return () => {
      tween.kill()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('keydown', skip)
      el.removeEventListener('pointerdown', skip)
    }
  }, [])

  useEffect(() => {
    if (done) return
    lockScroll(true)
    return () => lockScroll(false)
  }, [done])

  return done ? null : <canvas ref={canvas} aria-hidden="true" className="fixed inset-0 z-[60] h-full w-full" />
}
