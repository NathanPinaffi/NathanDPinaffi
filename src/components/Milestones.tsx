import { ArrowUpRight } from 'lucide-react'
import { milestones } from '../data/portfolioContent'
import { useLanguage } from '../lib/language'
import { PixelIcon } from './Primitives'

/** Linha do tempo do IFSULDEMINAS. O NarrativeStream risca a linha conforme a rolagem. */
export function Milestones() {
  const { t } = useLanguage()
  return (
    <ol data-timeline className="relative mt-10 flex flex-col gap-8">
      <li aria-hidden="true" className="absolute top-3 bottom-20 left-[15px] w-0.5 bg-white/10"><span data-timeline-line className="block h-full origin-top bg-pixel" /></li>
      {milestones.map((m, i) => (
        <li key={i} className="relative grid grid-cols-[32px_minmax(0,1fr)] gap-5">
          <span className="flex h-8 w-8 items-center justify-center bg-obsidian" aria-hidden="true">
            {m.medal ? <PixelIcon name="medal" className="w-8 text-pixel" /> : <span className="h-3.5 w-3.5 bg-pixel" />}
          </span>
          <div>
            <p className="font-mono text-pixel">{m.year}</p>
            <h3 className="font-display text-xl font-medium sm:text-2xl">
              {m.url
                ? <a href={m.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 underline decoration-pixel decoration-2 underline-offset-4 hover:text-pixel">{t(m.name)}<ArrowUpRight size={18} aria-hidden="true" /></a>
                : t(m.name)}
            </h3>
            <p className="mt-1 leading-relaxed text-mist">{t(m.detail)}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
