import { useLayoutEffect, useRef } from 'react'
import adultUrl from '../assets/nathan.webp'
import childUrl from '../assets/nathan-infancia.webp'
import { gsap, prefersReducedMotion } from '../lib/motion'

const W = 800
const H = 1140
/** Tamanho dos blocos, do contínuo ao pixel. */
const BLOCKS = [1, 5, 8, 14, 22, 34, 50]

/** O retrato de hoje se desfaz em pixels e volta como a foto de infância. */
export function PixelPortrait({ alt }: { alt: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useLayoutEffect(() => {
    const ctx = canvas.current!.getContext('2d')!
    const tiny = document.createElement('canvas')
    const tctx = tiny.getContext('2d')!
    const adult = new Image(), child = new Image()
    const state = { p: 0 }
    const still = prefersReducedMotion()
    let last = ''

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
    <canvas
      ref={canvas} id="portrait" width={W} height={H} role="img" aria-label={alt}
      className="relative z-[5] block h-[min(50svh,118vw)] w-auto lg:h-[min(72svh,52vw)]"
      style={{ maskImage: 'linear-gradient(#000 74%, transparent 99%)' }}
    />
  )
}
