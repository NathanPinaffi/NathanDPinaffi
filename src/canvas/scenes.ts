import coast from '../data/coastlines.json'
import { universities } from '../data/portfolioContent'
import { stage } from '../lib/stage'
import { MARK, MARK_DOT } from '../lib/shapes'

/** O cenário inteiro são estas linhas. Cada cena só decide onde os pontos ficam. */
export const LINES = 48
export const POINTS = 48
const TAU = Math.PI * 2

export interface Frame {
  x: Float32Array
  y: Float32Array
  /** Profundidade, de -1 (fundo) a 1 (frente). */
  z: Float32Array
  /** Mistura entre as duas cores da cena, por ponto. */
  c: Float32Array
  /** Opacidade e espessura, por linha. */
  a: Float32Array
  w: Float32Array
}

export interface View {
  t: number
  width: number
  height: number
  cx: number
  cy: number
  /** Unidade de tamanho da cena, em px. */
  u: number
  /** Cursor em px e deslocamento normalizado (-1 a 1). */
  px: number
  py: number
  mx: number
  my: number
  /** Progresso da abertura e da rota de voo. */
  opening: number
  flight: number
}

type RGB = [number, number, number]
export interface Scene {
  colors: [RGB, RGB]
  /** Quanto a profundidade apaga o que está atrás, e quão rápido. */
  fog: number
  depth: number
  draw: (f: Frame, v: View) => void
}

const GREEN: RGB = [58, 189, 73]
const PHOTON: RGB = [175, 255, 182]
const CYAN: RGB = [0, 229, 255]
const VIOLET: RGB = [139, 92, 246]
const CHALK: RGB = [233, 237, 232]

export const createFrame = (): Frame => ({
  x: new Float32Array(LINES * POINTS),
  y: new Float32Array(LINES * POINTS),
  z: new Float32Array(LINES * POINTS),
  c: new Float32Array(LINES * POINTS),
  a: new Float32Array(LINES),
  w: new Float32Array(LINES),
})

/** Gira (yaw, depois pitch) e projeta um ponto 3D com perspectiva leve. */
function put(f: Frame, i: number, v: View, x: number, y: number, z: number, yaw: number, pitch: number, size = 1) {
  const x1 = x * Math.cos(yaw) + z * Math.sin(yaw)
  const z1 = -x * Math.sin(yaw) + z * Math.cos(yaw)
  const y2 = y * Math.cos(pitch) - z1 * Math.sin(pitch)
  const z2 = y * Math.sin(pitch) + z1 * Math.cos(pitch)
  const k = (v.u * size) / (1 - z2 * 0.14)
  f.x[i] = v.cx + x1 * k
  f.y[i] = v.cy - y2 * k
  f.z[i] = z2
}

/* ---------- 0. Órbitas e campo gravitacional ---------- */

const ORBITS = 9
export const orbitRadius = (i: number) => 0.62 + i * 0.145

export function orbitPoint(v: View, orbit: number, angle: number) {
  const r = orbitRadius(orbit)
  const tilt = 1.2 - v.opening * 0.35 + v.my * 0.08 + Math.sin(orbit * 2.1) * 0.07
  const roll = -0.24 + Math.sin(orbit * 1.7) * 0.06 + v.mx * 0.06
  const ox = Math.cos(angle) * r
  const oy = Math.sin(angle) * r * Math.cos(tilt)
  return {
    x: v.cx + (ox * Math.cos(roll) - oy * Math.sin(roll)) * v.u,
    y: v.cy + (ox * Math.sin(roll) + oy * Math.cos(roll)) * v.u,
    z: Math.sin(angle),
  }
}

const orbits: Scene = {
  colors: [GREEN, PHOTON],
  fog: 0.75,
  depth: 0.6,
  draw(f, v) {
    for (let l = 0; l < LINES; l++) {
      const isOrbit = l < ORBITS
      f.a[l] = isOrbit ? 0.62 - l * 0.045 : 0.5
      f.w[l] = isOrbit ? 1.3 : 1.2
      if (isOrbit) {
        for (let p = 0; p < POINTS; p++) {
          const q = orbitPoint(v, l, (p / (POINTS - 1)) * TAU)
          const i = l * POINTS + p
          f.x[i] = q.x; f.y[i] = q.y; f.z[i] = q.z; f.c[i] = 0
        }
        continue
      }
      // Vetores do campo: somam a atração do centro e a do cursor.
      const n = l - ORBITS
      const ang = n * 2.39996
      const r = (1.05 + Math.sqrt(n / (LINES - ORBITS)) * 1.15) * v.u
      const bx = v.cx + Math.cos(ang) * r
      const by = v.cy + Math.sin(ang) * r * 0.78
      let gx = (v.cx - bx) / r, gy = (v.cy - by) / r
      const dx = v.px - bx, dy = v.py - by
      const d = Math.hypot(dx, dy) + 40
      const pull = Math.min(1.6, (v.u * 0.55) / d)
      gx += (dx / d) * pull; gy += (dy / d) * pull
      const len = v.u * 0.085
      for (let p = 0; p < POINTS; p++) {
        const k = p / (POINTS - 1)
        const i = l * POINTS + p
        f.x[i] = bx + gx * len * k; f.y[i] = by + gy * len * k; f.z[i] = -0.4; f.c[i] = k
      }
    }
  },
}

/* ---------- 1. Rede lógica ---------- */

const rng = ((s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(77)
const COLUMNS = [4, 6, 7, 6, 3]
export const nodes = COLUMNS.flatMap((n, col) =>
  Array.from({ length: n }, (_, row) => ({
    col,
    x: -1.15 + col * 0.575,
    y: ((row + 0.5) / n - 0.5) * 1.9 + (rng() - 0.5) * 0.1,
  })),
)
export const edges = Array.from({ length: LINES }, (_, i) => {
  const from = nodes.filter((n) => n.col < 4)
  const a = from[i % from.length]
  const next = nodes.filter((n) => n.col === a.col + 1)
  const near = [...next].sort((p, q) => Math.abs(p.y - a.y) - Math.abs(q.y - a.y))
  const b = near[Math.min(near.length - 1, Math.floor(i / from.length) + (rng() > 0.7 ? 1 : 0))]
  return { a, b, mid: 0.25 + rng() * 0.5 }
})

/** Caminho em ângulos retos, como trilha de circuito. */
export function edgePoint(v: View, l: number, k: number) {
  const { a, b, mid } = edges[l]
  const w = b.x - a.x, h = Math.abs(b.y - a.y)
  const s = k * (w + h)
  let x: number, y: number
  if (s < w * mid) { x = a.x + s; y = a.y }
  else if (s < w * mid + h) { x = a.x + w * mid; y = a.y + Math.sign(b.y - a.y) * (s - w * mid) }
  else { x = a.x + s - h; y = b.y }
  return { x: v.cx + x * v.u + v.mx * 10, y: v.cy + y * v.u + v.my * 10 }
}

const network: Scene = {
  colors: [GREEN, CYAN],
  fog: 0,
  depth: 1,
  draw(f, v) {
    for (let l = 0; l < LINES; l++) {
      f.a[l] = 0.42
      f.w[l] = 1.2
      for (let p = 0; p < POINTS; p++) {
        const i = l * POINTS + p
        const q = edgePoint(v, l, p / (POINTS - 1))
        f.x[i] = q.x; f.y[i] = q.y; f.z[i] = 0
        f.c[i] = edges[l].a.col / 4 + p / POINTS / 4
      }
    }
  },
}

/* ---------- 2. Toro: curvatura positiva por fora, negativa por dentro ---------- */

const torus: Scene = {
  colors: [VIOLET, CYAN],
  fog: 0.82,
  depth: 0.75,
  draw(f, v) {
    const R = 0.76, r = 0.34
    const yaw = v.t * 0.12 + v.mx * 0.25, pitch = 0.82 + v.my * 0.15
    for (let l = 0; l < LINES; l++) {
      f.a[l] = 0.85
      f.w[l] = 1.15
      for (let p = 0; p < POINTS; p++) {
        const k = (p / (POINTS - 1)) * TAU
        const ring = l < 28
        const a = ring ? (l / 28) * TAU : k
        const b = ring ? k : ((l - 28) / 20) * TAU
        const i = l * POINTS + p
        const q = R + r * Math.cos(b)
        put(f, i, v, q * Math.cos(a), r * Math.sin(b), q * Math.sin(a), yaw, pitch)
        f.c[i] = Math.min(1, Math.max(0, 0.5 + Math.cos(b) * 1.1)) // sinal de K
      }
    }
  },
}

/* ---------- 3. Esfera de Bloch ---------- */

export const blochAngles = (t: number) => ({ theta: 0.95 + Math.sin(t * 0.35) * 0.45, phi: t * 0.55 })

const bloch: Scene = {
  colors: [VIOLET, CYAN],
  fog: 0.8,
  depth: 0.8,
  draw(f, v) {
    const yaw = 0.5 + v.mx * 0.25, pitch = 0.32 + v.my * 0.12
    const { theta, phi } = blochAngles(v.t)
    const s = [Math.sin(theta) * Math.cos(phi), Math.cos(theta), Math.sin(theta) * Math.sin(phi)]
    for (let l = 0; l < LINES; l++) {
      const state = l === 47, axis = l >= 44 && l < 47, trail = l === 43, equator = l === 42
      f.a[l] = state ? 1 : trail ? 0.9 : axis ? 0.55 : equator ? 0.9 : 0.34
      f.w[l] = state ? 3.5 : trail ? 1.8 : 1.1
      for (let p = 0; p < POINTS; p++) {
        const i = l * POINTS + p
        const k = p / (POINTS - 1)
        let x: number, y: number, z: number
        if (state) [x, y, z] = s.map((n) => n * k)
        else if (axis) { const m = k * 2.3 - 1.15; x = l === 44 ? m : 0; y = l === 45 ? m : 0; z = l === 46 ? m : 0 }
        else if (trail) { const g = phi - k * 2.6; x = Math.sin(theta) * Math.cos(g); y = Math.cos(theta); z = Math.sin(theta) * Math.sin(g) }
        else if (l < 24) { const m = (l / 24) * TAU, g = k * Math.PI; x = Math.sin(g) * Math.cos(m); y = Math.cos(g); z = Math.sin(g) * Math.sin(m) }
        else { const g = equator ? Math.PI / 2 : ((l - 23) / 19) * Math.PI; x = Math.sin(g) * Math.cos(k * TAU); y = Math.cos(g); z = Math.sin(g) * Math.sin(k * TAU) }
        put(f, i, v, x, y, z, yaw, pitch, 0.98)
        f.c[i] = state || trail ? 1 : equator ? 0.7 : 0.1
        if (state) f.z[i] = 1
      }
    }
  },
}

/** Projeta um ponto da esfera de Bloch, para os rótulos. */
export function blochLabel(v: View, x: number, y: number, z: number) {
  const f = { x: [0], y: [0], z: [0] } as unknown as Frame
  put(f, 0, v, x, y, z, 0.5 + v.mx * 0.25, 0.32 + v.my * 0.12, 0.98)
  return { x: f.x[0], y: f.y[0] }
}

/* ---------- 4. Globo e rota de Campinas aos Estados Unidos ---------- */

const RAD = Math.PI / 180
const vec = (lon: number, lat: number): RGB => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)]
const CAMPINAS = vec(-47.06, -22.91)
const USA = vec(-98.58, 39.83) // centro geográfico do país
const dot = (a: RGB, b: RGB) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const CAMPUSES = universities.map((u) => vec(...u.at))
/** Ponta da rota. Desliza até o campus escolhido. */
let goal: RGB = [...USA]

/** Distância em km pela superfície, com raio médio de 6371 km. */
export const distanceFromCampinas = (at: [number, number]) => 6371 * Math.acos(dot(CAMPINAS, vec(...at)))

export function campusPoint(v: View, i: number) {
  const f = { x: [0], y: [0], z: [0] } as unknown as Frame
  globePut(f, 0, v, CAMPUSES[i])
  return { x: f.x[0], y: f.y[0] }
}

function globePut(f: Frame, i: number, v: View, [x, y, z]: RGB) {
  put(f, i, v, x, y, z, (68 + Math.sin(v.t * 0.14) * 5 + v.mx * 8) * RAD, (8 + v.my * 5) * RAD * 1, 1.08)
}

function arc(k: number): RGB {
  const omega = Math.acos(dot(CAMPINAS, goal))
  const p = Math.sin((1 - k) * omega) / Math.sin(omega), q = Math.sin(k * omega) / Math.sin(omega)
  const lift = 1 + Math.sin(k * Math.PI) * 0.16
  return CAMPINAS.map((n, i) => (n * p + goal[i] * q) * lift) as RGB
}

export function flightPoint(v: View, k: number) {
  const f = { x: [0], y: [0], z: [0] } as unknown as Frame
  globePut(f, 0, v, arc(k))
  return { x: f.x[0], y: f.y[0] }
}

const globe: Scene = {
  colors: [CYAN, PHOTON],
  fog: 1,
  depth: 3.2,
  draw(f, v) {
    const target = stage.campus ? vec(...stage.campus.at) : USA
    goal = goal.map((n, i) => n + (target[i] - n) * 0.09) as RGB
    const size = Math.hypot(...goal)
    goal = goal.map((n) => n / size) as RGB
    for (let l = 0; l < LINES; l++) {
      const land = l < 34, route = l === 47, plan = l === 46, limb = l === 45
      f.a[l] = land ? 0.85 : route ? 1 : plan ? 0.4 : limb ? 0.4 : 0.15
      f.w[l] = land ? 1.25 : route ? 3.2 : 1
      for (let p = 0; p < POINTS; p++) {
        const i = l * POINTS + p
        const k = p / (POINTS - 1)
        f.c[i] = route || plan ? 1 : 0
        if (land) globePut(f, i, v, vec(coast[l][p * 2], coast[l][p * 2 + 1]))
        else if (route) globePut(f, i, v, arc(k * v.flight))
        else if (plan) globePut(f, i, v, arc(k))
        else if (limb) { f.x[i] = v.cx + Math.cos(k * TAU) * v.u * 1.08; f.y[i] = v.cy + Math.sin(k * TAU) * v.u * 1.08; f.z[i] = 1 }
        else if (l < 39) globePut(f, i, v, vec(k * 360, -60 + (l - 34) * 30))
        else globePut(f, i, v, vec((l - 39) * 30, k * 360 - 180))
        if (route || plan) f.z[i] = 1
      }
    }
  },
}

/* ---------- 5. Pautas do caderno ---------- */

const notebook: Scene = {
  colors: [GREEN, VIOLET],
  fog: 0,
  depth: 1,
  draw(f, v) {
    const gap = v.height / 24
    for (let l = 0; l < LINES; l++) {
      f.a[l] = 0.13
      f.w[l] = 1
      const y = ((l % 24) + 0.5) * gap
      for (let p = 0; p < POINTS; p++) {
        const i = l * POINTS + p
        f.x[i] = (p / (POINTS - 1)) * v.width; f.y[i] = y; f.z[i] = 0; f.c[i] = p / POINTS
      }
    }
  },
}

/* ---------- 6. O símbolo NP, em linhas de varredura ---------- */

const ROWS = 16
const scan: { x0: number; x1: number; y: number; dot: boolean }[] = []
{
  const ctx = document.createElement('canvas').getContext('2d')!
  const shape = new Path2D(MARK), dot = new Path2D(MARK_DOT)
  for (let r = 0; r < ROWS; r++) {
    const y = ((r + 0.5) * 100) / ROWS
    const runs: typeof scan = []
    let start = -1
    for (let x = 0.25; x < 127; x += 0.5) {
      const inside = ctx.isPointInPath(shape, x, y, 'evenodd') || ctx.isPointInPath(dot, x, y)
      if (inside && start < 0) start = x
      if (!inside && start >= 0) { runs.push({ x0: start, x1: x, y, dot: ctx.isPointInPath(dot, start + 1, y) }); start = -1 }
    }
    for (let k = 0; k < 3; k++) scan.push(runs[k] ?? { ...runs[0], x1: runs[0].x0 })
    if (runs.length > 3) scan[scan.length - 1] = runs[3]
    if (runs.length > 3) scan[scan.length - 2] = { ...runs[1], x1: runs[2].x1 }
  }
}

const mark: Scene = {
  colors: [CHALK, GREEN],
  fog: 0,
  depth: 1,
  draw(f, v) {
    const s = (v.u * 1.5) / 125
    for (let l = 0; l < LINES; l++) {
      const run = scan[l]
      f.a[l] = run.x1 > run.x0 ? 1 : 0
      f.w[l] = (100 / ROWS) * s * 0.66
      for (let p = 0; p < POINTS; p++) {
        const i = l * POINTS + p
        f.x[i] = v.cx + (run.x0 + (run.x1 - run.x0) * (p / (POINTS - 1)) - 62.5) * s
        f.y[i] = v.cy + (run.y - 50) * s
        f.z[i] = 0
        f.c[i] = run.dot ? 1 : 0
      }
    }
  },
}

export const scenes: Scene[] = [orbits, network, torus, bloch, globe, notebook, mark]
