import { useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib/motion'

const BLOCKS = [1, 6, 10, 16, 26, 42, 64]

/** Foto que entra em pixels grandes e ganha definição com a rolagem. */
export function PixelPhoto({ src, alt, width, height }: { src: string; alt: string; width: number; height: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const el = canvas.current!
    const ctx = el.getContext('2d')!
    const tiny = document.createElement('canvas')
    const image = new Image()
    const state = { level: BLOCKS.length - 1 }
    let last = 0
    const paint = () => {
      const block = BLOCKS[Math.round(state.level)]
      if (!image.complete || !image.naturalWidth || block === last) return
      last = block
      ctx.clearRect(0, 0, width, height)
      if (block === 1) return // a foto de baixo aparece inteira
      tiny.width = Math.ceil(width / block); tiny.height = Math.ceil(height / block)
      const t = tiny.getContext('2d')!
      t.imageSmoothingQuality = 'high'
      t.drawImage(image, 0, 0, tiny.width, tiny.height)
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(tiny, 0, 0, tiny.width * block, tiny.height * block)
    }
    image.onload = paint
    image.src = src
    const context = gsap.context(() => {
      gsap.to(state, { level: 0, ease: 'none', onUpdate: paint, scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 38%', scrub: 0.4 } })
    })
    return () => context.revert()
  }, [src, width, height])
  return (
    <span className="relative block overflow-hidden rounded-xl" style={{ aspectRatio: `${width} / ${height}` }}>
      <img src={src} alt={alt} width={width} height={height} className="h-full w-full object-cover" />
      <canvas ref={canvas} width={width} height={height} aria-hidden="true" className="absolute inset-0 h-full w-full" />
    </span>
  )
}
