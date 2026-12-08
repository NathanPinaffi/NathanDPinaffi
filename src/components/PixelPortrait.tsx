import { useLayoutEffect, useRef } from 'react'
import adultUrl from '../assets/nathan.webp'
import childUrl from '../assets/nathan-infancia.webp'
import { gsap, prefersReducedMotion } from '../lib/motion'

const W = 800
const H = 1140
/** Tamanho dos blocos, do contínuo ao pixel. */
const BLOCKS = [1, 5, 8, 14, 22, 34, 50]

/** Folga em volta do retrato para a aura, e a escala em que ela é desenhada: o desfoque dispensa detalhe. */
const PAD = 120
const SCALE = 0.25
/** Uma linha de luz colada ao contorno e um halo mais largo e fraco. `grow` é quanto a silhueta cresce. */
const AURA = [
  { grow: 20, blur: 16, color: '#3abd49', opacity: 0.6 },
  { grow: 5, blur: 3, color: '#afffb6', opacity: 0.65 },
]

/** O retrato de hoje se desfaz em pixels e volta como a foto de infância. */
export function PixelPortrait({ alt }: { alt: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const aura = useRef<(HTMLCanvasElement | null)[]>([])

  useLayoutEffect(() => {
    const ctx = canvas.current!.getContext('2d')!
    const tiny = document.createElement('canvas')
    const tctx = tiny.getContext('2d')!
    const adult = new Image(), child = new Image()
    const state = { p: 0 }
    const still = prefersReducedMotion()
    let last = ''

    // A aura nasce da própria silhueta, então acompanha a troca do retrato pela foto de infância.
    const paintAura = () => AURA.forEach(({ grow, color }, i) => {
      const el = aura.current[i]!, g = el.getContext('2d')!
      g.globalCompositeOperation = 'source-over'
      g.clearRect(0, 0, el.width, el.height)
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2
        g.drawImage(canvas.current!, (PAD + Math.cos(a) * grow) * SCALE, (PAD + Math.sin(a) * grow) * SCALE, W * SCALE, H * SCALE)
      }
      g.globalCompositeOperation = 'source-in'
      g.fillStyle = color
      g.fillRect(0, 0, el.width, el.height)
    })

    const paint = () => {
      const p = state.p
      const distance = Math.min(1, Math.abs(p - 0.5) / 0.38) // 0 no meio da troca
      const block = still ? 1 : BLOCKS[Math.round((1 - distance) * (BLOCKS.length - 1))]
      const blend = Math.round(Math.min(1, Math.max(0, (p - 0.44) / 0.12)) * 12) / 12
      const key = `${block}|${blend}`
      if (key === last || !adult.complete || !child.complete) return
      last = key
      tiny.width = Math.ceil(W / block); tiny.height = Math.ceil(H / block)
      tctx.imageSmoothingQuality = 'high'
      for (const [image, alpha] of [[adult, 1 - blend], [child, blend]] as const) {
        if (!alpha) continue
        tctx.globalAlpha = alpha
        tctx.drawImage(image, 0, 0, tiny.width, tiny.height)
      }
      ctx.clearRect(0, 0, W, H)
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(tiny, 0, 0, tiny.width * block, tiny.height * block)
      paintAura()
    }

    adult.onload = child.onload = paint
    adult.src = adultUrl
    child.src = childUrl
    const context = gsap.context(() => {
      gsap.to(state, { p: 1, ease: 'none', onUpdate: paint, scrollTrigger: { trigger: '#nathan', start: 'top 92%', end: 'top 12%', scrub: still ? true : 0.5 } })
    })
    return () => context.revert()
  }, [])

  return (
    <div className="relative z-[5]">
      <div aria-hidden="true" className="aura absolute" style={{ inset: `${(-PAD / H) * 100}% ${(-PAD / W) * 100}%`, maskImage: 'linear-gradient(#000 55%, transparent 86%)' }}>
        {AURA.map(({ blur, opacity }, i) => (
          <canvas
            key={blur} ref={(el) => { aura.current[i] = el }} width={(W + PAD * 2) * SCALE} height={(H + PAD * 2) * SCALE}
            className="absolute inset-0 h-full w-full" style={{ filter: `blur(${blur}px)`, opacity }}
          />
        ))}
      </div>
      <canvas
        ref={canvas} id="portrait" width={W} height={H} role="img" aria-label={alt}
        className="relative block h-[min(50svh,118vw)] w-auto lg:h-[min(72svh,52vw)]"
        style={{ maskImage: 'linear-gradient(#000 74%, transparent 99%)' }}
      />
    </div>
  )
}
