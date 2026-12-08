import { useLayoutEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { github, links, repositories } from '../data/portfolioContent'
import { useLanguage } from '../lib/language'
import { gsap, prefersReducedMotion } from '../lib/motion'
import { stage } from '../lib/stage'
import { FloatingObjects } from './FloatingObjects'

/** Desenha só enquanto está na tela, a no máximo `fps` quadros por segundo. */
function usePixelCanvas(width: number, height: number, fps: number, setup: (ctx: CanvasRenderingContext2D) => (t: number) => void, warmup = 0) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const el = ref.current!
    el.width = width
    el.height = height
    const frame = setup(el.getContext('2d')!)
    for (let i = 0; i <= warmup; i++) frame(i / fps)
    if (prefersReducedMotion()) return
    let visible = false, last = 0
    const observer = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    observer.observe(el)
    const tick = () => {
      if (!visible || stage.paused || stage.time - last < 1 / fps) return
      last = stage.time
      frame(stage.time)
    }
    gsap.ticker.add(tick)
    return () => { gsap.ticker.remove(tick); observer.disconnect() }
  }, [width, height, fps, setup, warmup])
  return ref
}

const FIRE_W = 72, FIRE_H = 44, HEAT = 36
const FIRE = Array.from({ length: HEAT + 1 }, (_, i) => {
  const stops = [[7, 8, 11], [14, 42, 23], [23, 117, 40], [58, 189, 73], [175, 255, 182], [240, 255, 241]]
  const k = (i / HEAT) * (stops.length - 1), n = Math.min(stops.length - 2, Math.floor(k))
  return stops[n].map((c, j) => c + (stops[n + 1][j] - c) * (k - n))
})

/** Cada pixel herda o calor do pixel de baixo, perde um pouco e o vento desloca: o fogo do projeto, no verde da marca. */
function setupFire(ctx: CanvasRenderingContext2D) {
  const heat = new Uint8Array(FIRE_W * FIRE_H)
  heat.fill(HEAT, FIRE_W * (FIRE_H - 1))
  const image = ctx.createImageData(FIRE_W, FIRE_H)
  return () => {
    for (let y = 1; y < FIRE_H; y++) {
      for (let x = 0; x < FIRE_W; x++) {
        const decay = Math.floor(Math.random() * 3)
        const to = (y - 1) * FIRE_W + ((x - decay + 1 + FIRE_W) % FIRE_W)
        heat[to] = Math.max(0, heat[y * FIRE_W + x] - decay)
      }
    }
    heat.forEach((h, i) => { const [r, g, b] = FIRE[h]; image.data.set([r, g, b, h < 3 ? h * 60 : 255], i * 4) })
    ctx.putImageData(image, 0, 0)
  }
}

const ORBIT_W = 150, ORBIT_H = 110
function setupOrbit(ctx: CanvasRenderingContext2D) {
  const cx = 78, cy = 55
  return (t: number) => {
    ctx.clearRect(0, 0, ORBIT_W, ORBIT_H)
    const body = (r: number, a: number, size: number, color: string) => {
      ctx.fillStyle = color
      ctx.fillRect(Math.round(cx + Math.cos(a) * r - size / 2), Math.round(cy + Math.sin(a) * r * 0.62 - size / 2), size, size)
    }
    for (const r of [26, 46, 68]) for (let i = 0; i < r * 1.6; i++) body(r, (i / (r * 1.6)) * Math.PI * 2, 1, 'rgb(0 229 255 / 0.45)')
    for (let y = -11; y <= 11; y++) { const half = Math.round(Math.sqrt(121 - y * y)); ctx.fillStyle = y < -3 ? '#afffb6' : '#3abd49'; ctx.fillRect(cx - half, cy + y, half * 2, 1) }
    body(26, t * 1.1, 5, '#e9ede8'); body(46, t * 0.55 + 2, 7, '#00e5ff'); body(68, t * 0.3 + 4, 6, '#8b5cf6')
  }
}

const Fire = () => <canvas ref={usePixelCanvas(FIRE_W, FIRE_H, 24, setupFire, 90)} aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[58%] w-full [image-rendering:pixelated]" />
const Orbit = () => <canvas ref={usePixelCanvas(ORBIT_W, ORBIT_H, 20, setupOrbit)} aria-hidden="true" className="mx-auto w-full max-w-[24rem] self-center [image-rendering:pixelated]" />

export function GitHubProjects() {
  const { t } = useLanguage()
  return (
    <section id="projetos" className="relative z-20 mx-auto max-w-[1440px] scroll-mt-4 px-5 pt-32 pb-[12svh] sm:px-10 lg:px-16">
      <FloatingObjects items={[
        { icon: 'gamepad', x: '88%', y: '3%', size: 110, depth: 0.35, tone: 'text-telemetry' },
        { icon: 'floppy', x: '1%', y: '88%', size: 130, depth: 0.7, blur: 5, tone: 'text-pixel/50' },
      ]} />
      <h2 className="font-pixel text-5xl leading-[0.95] text-balance sm:text-7xl">{t(github.title)}</h2>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-mist">{t(github.intro)}</p>

      <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {repositories.map((repo) => (
          <motion.li
            key={repo.name} whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className={repo.visual === 'orbit' ? 'md:col-span-2' : ''}
          >
            <a href={repo.url} target="_blank" rel="noreferrer" className={`glass flex h-full overflow-hidden ${repo.visual ? 'min-h-[25rem]' : 'min-h-64'}`}>
              {repo.visual === 'fire' && <Fire />}
              <span className={`relative flex w-full gap-6 p-6 sm:p-8 ${repo.visual === 'orbit' ? 'flex-col sm:flex-row' : 'flex-col'}`}>
                <span className="flex min-w-0 flex-1 flex-col items-start">
                  <span className="flex w-full items-start justify-between gap-4">
                    <span className={`min-w-0 font-display font-medium tracking-tight [overflow-wrap:anywhere] ${repo.visual === 'orbit' ? 'text-4xl sm:text-5xl' : 'text-2xl'}`}>{repo.name}</span>
                    <ArrowUpRight size={22} aria-hidden="true" className="mt-1 shrink-0 text-pixel" />
                  </span>
                  <span className="mt-4 leading-relaxed text-[#c6d0ca] sm:text-lg">{t(repo.description)}</span>
                  {repo.visual !== 'fire' && <Meta stack={repo.stack} year={`${t(github.updated)} ${repo.year}`} />}
                </span>
                {repo.visual === 'orbit' && <span className="flex flex-1"><Orbit /></span>}
              </span>
            </a>
          </motion.li>
        ))}
      </ul>

      <a href={links[2].url} target="_blank" rel="noreferrer" className="glass mt-8 inline-flex min-h-14 items-center gap-3 !rounded-full px-7 text-lg font-medium hover:text-pixel">
        {t(github.all)}<ArrowUpRight size={20} aria-hidden="true" />
      </a>
    </section>
  )
}

function Meta({ stack, year }: { stack: string[]; year: string }) {
  return (
    <span className="mt-auto flex flex-col gap-3 pt-8">
      <span className="flex flex-wrap gap-2">{stack.map((s) => <span key={s} className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-sm">{s}</span>)}</span>
      <span className="text-sm text-mist">{year}</span>
    </span>
  )
}
