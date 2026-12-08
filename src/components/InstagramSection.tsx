import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Play } from 'lucide-react'
import avatar from '../assets/avatar.webp'
import gaussiana from '../assets/reel-gaussiana.webp'
import newton from '../assets/reel-newton.webp'
import relatividade from '../assets/reel-relatividade.webp'
import { instagram, reels, type Reel } from '../data/portfolioContent'
import { useLanguage } from '../lib/language'
import { FloatingObjects } from './FloatingObjects'

const COVERS = { newton, relatividade, gaussiana }

/** O player do Instagram só carrega depois do clique: a página fica leve e ninguém é rastreado sem querer. */
function ReelCard({ reel }: { reel: Reel }) {
  const { t } = useLanguage()
  const [playing, setPlaying] = useState(false)
  const url = `https://www.instagram.com/reel/${reel.id}/`
  return (
    <motion.li whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 320, damping: 26 }} className="glass flex flex-col p-3">
      <div className="relative overflow-hidden rounded-xl bg-black" style={{ paddingTop: playing ? 'calc(125% + 54px)' : '125%' }}>
        {playing ? (
          // O player tem um cabeçalho de 54px e o vídeo em 4:5.
          <iframe src={`${url}embed/`} title={t(reel.title)} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen scrolling="no" className="absolute top-0 left-0 h-[calc(100%+260px)] w-full border-0 bg-black" />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} aria-label={`${t(instagram.watch)}: ${t(reel.title)}`} className="group absolute inset-0 cursor-pointer">
            <img src={COVERS[reel.cover]} alt="" loading="lazy" width={720} height={900} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            {reel.cover === 'gaussiana' && (
              <svg viewBox="0 0 400 500" aria-hidden="true" className="absolute inset-0 h-full w-full">
                <path d="M20 440C120 440 140 210 200 210S280 440 380 440Z" fill="rgb(58 189 73 / 0.25)" />
                <path d="M20 440C120 440 140 210 200 210S280 440 380 440" fill="none" stroke="#3abd49" strokeWidth={4} />
                <path d="M14 441H386" stroke="#e9ede8" strokeWidth={2} />
              </svg>
            )}
            <span className="absolute right-4 bottom-4">
              <span className="flex h-18 w-18 items-center justify-center rounded-full border border-white/40 bg-black/45 text-white shadow-[0_10px_40px_rgb(0_0_0/0.5)] backdrop-blur-md transition-colors group-hover:bg-pixel group-hover:text-obsidian"><Play size={30} fill="currentColor" className="ml-1" aria-hidden="true" /></span>
            </span>
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col items-start px-3 pt-5 pb-2">
        <h3 className="font-display text-2xl leading-tight font-medium text-balance">{t(reel.title)}</h3>
        <p className="mt-2 leading-relaxed text-mist">{t(reel.summary)}</p>
        <a href={url} target="_blank" rel="noreferrer" className="mt-auto inline-flex min-h-11 items-center gap-2 pt-3 font-medium hover:text-pixel">{t(instagram.external)}<ArrowUpRight size={17} aria-hidden="true" className="text-pixel" /></a>
      </div>
    </motion.li>
  )
}

export function InstagramSection() {
  const { t } = useLanguage()
  return (
    <section id="instagram" className="relative z-20 mx-auto max-w-[1440px] px-5 pt-28 pb-[14svh] sm:px-10 lg:px-16">
      <FloatingObjects items={[
        { icon: 'heart', x: '90%', y: '2%', size: 90, depth: 0.4 },
        { icon: 'planet', x: '-2%', y: '70%', size: 150, depth: 0.7, blur: 6, tone: 'text-quantum/50' },
      ]} />
      <h2 className="font-display text-4xl font-medium tracking-tight sm:text-6xl">{t(instagram.title)}</h2>

      <div className="glass mt-10 flex flex-col items-start gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:gap-8">
        <div className="flex items-center gap-5">
          <img src={avatar} alt="Nathan Pinaffi" width={240} height={240} className="h-24 w-24 shrink-0 rounded-full border-2 border-pixel p-1" />
          <div>
            <p className="font-display text-2xl font-medium">{instagram.handle}</p>
            <p className="mt-1 text-mist">{t(instagram.bio)}</p>
          </div>
        </div>
        <p className="max-w-xl text-lg leading-relaxed lg:ml-auto">{t(instagram.intro)}</p>
        <motion.a
          href={instagram.url} target="_blank" rel="noreferrer" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
          className="inline-flex min-h-14 shrink-0 items-center gap-3 bg-pixel px-7 font-pixel text-2xl tracking-wide text-obsidian uppercase"
        >
          {t(instagram.follow)} <span aria-hidden="true">&gt;</span>
        </motion.a>
      </div>

      <ul className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {reels.map((reel) => <ReelCard key={reel.id} reel={reel} />)}
      </ul>
    </section>
  )
}
