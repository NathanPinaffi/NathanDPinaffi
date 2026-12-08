import card from '../assets/unicamp-carteira.webp'
import sign from '../assets/unicamp-letreiro.webp'
import { unicamp } from '../data/portfolioContent'
import { useLanguage } from '../lib/language'
import { PixelPhoto } from './PixelPhoto'
import { PixelIcon } from './Primitives'

/** Duas fotos em planos diferentes: a da frente anda mais com a rolagem. */
export function UnicampPhotos() {
  const { t } = useLanguage()
  return (
    <div className="relative w-full min-w-0 pb-24 sm:pb-40 lg:pb-52">
      <div data-tilt className="glass p-3 sm:p-4"><PixelPhoto src={sign} alt={t(unicamp.photos.sign)} width={1200} height={900} /></div>
      <div data-shift="90" className="absolute right-0 bottom-0 w-[42%] sm:right-6">
        <div className="glass rotate-3 p-2 sm:p-3"><PixelPhoto src={card} alt={t(unicamp.photos.card)} width={720} height={900} /></div>
      </div>
    </div>
  )
}

export function UnicampActivities() {
  const { t } = useLanguage()
  return (
    <ul className="mt-8 flex flex-col gap-6">
      {unicamp.activities.map((a) => (
        <li key={a.icon} className="grid grid-cols-[40px_minmax(0,1fr)] gap-5">
          <PixelIcon name={a.icon} className="mt-1 w-10 text-pixel" />
          <div>
            <h3 className="font-display text-xl leading-snug font-medium">{t(a.name)}</h3>
            <p className="mt-1 leading-relaxed text-mist">{t(a.detail)}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
