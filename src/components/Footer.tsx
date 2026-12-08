import { ArrowUpRight } from 'lucide-react'
import { footer, links } from '../data/portfolioContent'
import { useLanguage } from '../lib/language'
import { MagneticLink } from './Primitives'

/** O símbolo NP, desenhado pelo cenário no centro da tela, é o rodapé. Aqui ficam só status e links. */
export function Footer() {
  const { t } = useLanguage()
  return (
    <footer data-scene="6" data-scene-end="bottom bottom" className="relative z-20 flex min-h-[115svh] flex-col items-center justify-end gap-5 px-4 pb-20 lg:pb-8">
      <p className="flex flex-col items-center gap-x-8 gap-y-1 text-center text-sm text-mist sm:text-base md:flex-row">
        <span className="flex items-center gap-3 text-chalk"><span className="h-2.5 w-2.5 bg-pixel" aria-hidden="true" />{t(footer.place)}</span>
        <span>{t(footer.now)}</span>
        <span>{t(footer.waiting)}</span>
      </p>
      <ul className="glass flex items-center justify-center gap-1 !rounded-full px-3 py-1.5 sm:gap-6 sm:px-6">
        {links.map((link) => (
          <li key={link.name}>
            <MagneticLink href={link.url} className="flex min-h-12 items-center gap-1.5 px-2.5 font-display text-base font-medium hover:text-pixel sm:px-4 sm:text-xl">
              {link.name}<ArrowUpRight size={17} aria-hidden="true" className="text-pixel" /><span className="sr-only">{link.handle}</span>
            </MagneticLink>
          </li>
        ))}
      </ul>
    </footer>
  )
}
