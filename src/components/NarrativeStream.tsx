import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { enem, formulas, hero, milestonesIntro, sisprova, story, unicamp, type University } from '../data/portfolioContent'
import { useLanguage } from '../lib/language'
import { drawMarks, gsap, ScrollTrigger, prefersReducedMotion } from '../lib/motion'
import { scrollToId } from '../lib/smoothScroll'
import blackHole from '../assets/buraco-negro.webp'
import obaLogo from '../assets/logos/oba.webp'
import { CampusMap } from './CampusMap'
import { ChalkNote } from './Chalk'
import { EnemResults, EnemSheet } from './EnemSheet'
import { FloatingObjects } from './FloatingObjects'
import { GitHubProjects } from './GitHubProjects'
import { Milestones } from './Milestones'
import { PixelPortrait } from './PixelPortrait'
import { PixelIcon, Tex, Words } from './Primitives'
import { SisProvaScreens } from './SisProva'
import { SprayLink } from './SprayLink'
import { UnicampActivities, UnicampPhotos } from './Unicamp'
import { FlightCard, Terminal, Universities } from './ScrollCards'

const column = 'relative z-20 mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-16'
const passage = 'passage w-full min-w-0 max-w-[34rem] lg:max-w-[min(34rem,39vw)]'

/** Os títulos começam em pixel e ficam lisos quando a matemática entra na história. */
function Title({ children, pixel = false }: { children: string; pixel?: boolean }) {
  return (
    <h2 data-title className={`mb-6 text-balance ${pixel ? 'font-pixel text-5xl leading-[0.95] sm:text-7xl' : 'font-display text-4xl leading-[1.05] font-medium tracking-tight sm:text-6xl'}`}>
      {children}
    </h2>
  )
}

const Lead = ({ children }: { children: string }) => (
  <p data-lead className="text-lg leading-relaxed text-pretty sm:text-[1.35rem] sm:leading-[1.6]"><Words>{children}</Words></p>
)

const Beat = ({ children, className = '', id }: { children: ReactNode; className?: string; id?: string }) => (
  <div id={id} className={`flex min-h-[85svh] items-end pb-[10svh] lg:min-h-svh lg:items-center lg:pb-0 ${className}`}><div className={passage}>{children}</div></div>
)

export function NarrativeStream() {
  const root = useRef<HTMLElement>(null)
  const { lang, t } = useLanguage()
  const [campus, setCampus] = useState<University | null>(null)

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      if (prefersReducedMotion()) return
      gsap.utils.toArray<HTMLElement>('[data-lead]').forEach((el) => {
        gsap.fromTo(el.querySelectorAll('[data-word]'), { opacity: 0.22 }, {
          opacity: 1, ease: 'none', duration: 0.3, stagger: { amount: 1 },
          scrollTrigger: { trigger: el, start: 'top 90%', end: 'bottom 62%', scrub: 1 },
        })
        // O giz tem o próprio ritmo: começa com o texto já aceso e não acelera junto com a rolagem.
        const marks = el.querySelectorAll('[data-mark]')
        if (marks.length) drawMarks(marks, { trigger: el, start: 'center 60%' })
      })
      gsap.utils.toArray<HTMLElement>('[data-note]').forEach((el) => {
        gsap.fromTo(el.querySelectorAll('[data-chalk]'), { strokeDashoffset: 1010 }, {
          strokeDashoffset: 0, ease: 'sine.inOut', duration: 0.35, stagger: 0.07,
          scrollTrigger: { trigger: el, start: 'top 78%', toggleActions: 'play none none reverse' },
        })
      })
      gsap.utils.toArray<HTMLElement>('[data-title]').forEach((el) => {
        gsap.fromTo(el, { y: 14 }, { y: -30, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.5 } })
      })
      gsap.utils.toArray<HTMLElement>('[data-timeline]').forEach((el) => {
        gsap.fromTo(el.querySelector('[data-timeline-line]'), { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 75%', end: 'bottom 60%', scrub: 0.4 } })
      })
      gsap.utils.toArray<HTMLElement>('[data-tilt]').forEach((el) => {
        gsap.fromTo(el, { rotateY: -16, rotateX: 8, y: 70, transformPerspective: 1200 }, { rotateY: 0, rotateX: 0, y: 0, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top 95%', end: 'center 55%', scrub: 0.5 } })
      })
      gsap.utils.toArray<HTMLElement>('[data-shift]').forEach((el) => {
        const d = Number(el.dataset.shift)
        gsap.fromTo(el, { y: d }, { y: -d, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.5 } })
      })
      // Abertura: cada linha do título sai em um ritmo.
      gsap.utils.toArray<HTMLElement>('[data-hero]').forEach((el) => {
        const [x, y] = el.dataset.hero!.split(',').map(Number)
        gsap.to(el, { x, y, ease: 'none', scrollTrigger: { trigger: document.getElementById('home'), start: 'top top', end: 'bottom top', scrub: 0.4 } })
      })
      gsap.utils.toArray<HTMLElement>('[data-formula]').forEach((el) => {
        gsap.fromTo(el, { clipPath: 'inset(0 100% 0 0)' }, {
          clipPath: 'inset(0 0% 0 0)', ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 66%', scrub: 0.4 },
        })
      })
    }, root)
    ScrollTrigger.refresh()
    return () => context.revert()
  }, [lang])

  return (
    <main ref={root}>
      <div id="opening" className="relative">
        {/* O retrato acompanha a abertura e a infância sem sair do lugar. */}
        <div className="pointer-events-none absolute inset-0">
          <div className="sticky top-0 flex h-svh items-end justify-center lg:items-center lg:justify-start lg:pl-[72%]">
            <div className="lg:-translate-x-1/2 lg:pt-10"><PixelPortrait alt={t(hero.portraitAlt)} /></div>
          </div>
        </div>

        <section id="home" className={`${column} flex min-h-svh flex-col pt-28 lg:justify-center lg:pt-24`}>
          <h1 className="font-pixel text-[clamp(3.4rem,6.6vw,6.5rem)] leading-[0.92]">
            <span className="sr-only">Nathan Pinaffi. </span>
            <span data-hero="-90,-40" className="block">{t(hero.lines[0])}</span>{' '}
            <span data-hero="40,-90" className="block pl-[0.65em]">{t(hero.lines[1])}</span>{' '}
            <span data-hero="130,-130" className="block pt-1 pl-[2.6em] text-[0.64em] text-pixel">{t(hero.lines[2])}</span>
          </h1>
          <div data-hero="60,-190" className="mt-8 hidden items-center gap-10 pl-10 text-pixel lg:flex" aria-hidden="true">
            <PixelIcon name="cat" className="w-16" />
            <span className="march flex items-center gap-2">
              {Array.from({ length: 6 }, (_, i) => <span key={i} className="h-1.5 w-1.5 bg-pixel" style={{ animationDelay: `${i * 0.14}s` }} />)}
              <svg viewBox="0 0 5 7" shapeRendering="crispEdges" className="-ml-1 h-7"><path fill="currentColor" d="M1 0h1v1h1v1h1v1h1v1h-1v1h-1v1h-1v1h-1v-1h1v-1h1v-1h1v-1h-1v-1h-1v-1h-1z" /></svg>
            </span>
            <PixelIcon name="heart" className="w-16" />
          </div>
          <p className="mt-5 max-w-xs text-base leading-relaxed text-balance text-mist lg:mt-8 lg:text-lg">{t(hero.intro)}</p>
          <SprayLink
            href="#projetos" onClick={(e) => { e.preventDefault(); scrollToId('projetos') }}
            className="mt-6 self-start lg:mt-8" inner="h-14 gap-4 px-8 text-2xl lg:h-16 lg:px-10 lg:text-3xl"
          >
            {t(hero.cta)} <span aria-hidden="true">&gt;</span>
          </SprayLink>
        </section>

        <section id="nathan" className={`${column} pt-[35svh] lg:pt-0`}>
          <FloatingObjects items={[
            { icon: 'planet', x: '40%', y: '24%', size: 92, depth: 0.35, tone: 'text-[#afffb6]' },
            { icon: 'rocket', x: '3%', y: '52%', size: 46, depth: 0.7 },
            { icon: 'planet', x: '92%', y: '70%', size: 190, depth: 0.9, blur: 7, tone: 'text-pixel/50', mobile: true },
          ]} />
          <Beat><Title pixel>{t(story.origin.title)}</Title><Lead>{t(story.origin.first)}</Lead></Beat>
          <Beat>
            <div className="mb-8 flex items-center gap-6">
              <PixelIcon name="medal" className="w-20 shrink-0 text-pixel drop-shadow-[0_0_24px_rgb(58_189_73/0.6)]" />
              <span className="rounded-2xl bg-white px-5 py-4"><img src={obaLogo} alt={t(story.origin.obaAlt)} width={751} height={400} className="h-auto w-40 sm:w-48" /></span>
            </div>
            <Lead>{t(story.origin.second)}</Lead><ChalkNote text={t(story.origin.note)} size={30} arrow="right" className="mt-10 lg:justify-end" /></Beat>
        </section>
      </div>

      <section data-scene="1" className={`${column} pt-[30svh]`}>
        <FloatingObjects items={[
          { die: true, x: '42%', y: '6%', size: 210, depth: 0.45, mobile: true },
          { icon: 'floppy', x: '90%', y: '30%', size: 72, depth: 0.6, tone: 'text-telemetry' },
          { icon: 'gamepad', x: '44%', y: '58%', size: 96, depth: 0.3 },
          { icon: 'key', x: '93%', y: '74%', size: 170, depth: 0.95, blur: 6, tone: 'text-telemetry/50' },
        ]} />
        <Beat><Title pixel>{t(story.systems.title)}</Title><Lead>{t(story.systems.first)}</Lead><Terminal /><ChalkNote text={t(story.systems.note)} size={27} className="mt-8" /></Beat>

        <div className="grid items-center gap-10 py-[14svh] lg:grid-cols-[minmax(0,34rem)_minmax(0,1fr)] lg:gap-16">
          <div className="passage min-w-0">
            <Title pixel>{t(sisprova.title)}</Title>
            <Lead>{t(sisprova.first)}</Lead>
            <div className="mt-6"><Lead>{t(sisprova.second)}</Lead></div>
            <ul className="mt-8 flex flex-wrap gap-2">{sisprova.stack.map((s) => <li key={s} className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-sm">{s}</li>)}</ul>
            <ChalkNote text={t(sisprova.note)} arrow="right" size={25} className="mt-8" />
          </div>
          <SisProvaScreens />
        </div>

        <Beat className="lg:!min-h-[90svh]"><Lead>{t(milestonesIntro)}</Lead><Milestones /></Beat>

        <div id="enem" className="grid items-start gap-10 py-[14svh] lg:grid-cols-[minmax(0,34rem)_minmax(0,1fr)] lg:gap-16">
          <div className="passage min-w-0">
            <Title pixel>{t(enem.title)}</Title>
            <Lead>{t(enem.first)}</Lead>
            <EnemResults />
            <ChalkNote text={t(enem.note)} size={27} className="mt-8" />
          </div>
          <EnemSheet />
        </div>
      </section>

      <GitHubProjects />

      <section data-scene="2" className={`${column} pt-[25svh]`}>
        <FloatingObjects items={[
          { icon: 'integral', x: '45%', y: '12%', size: 110, depth: 0.5, tone: 'text-telemetry' },
          { icon: 'integral', x: '95%', y: '66%', size: 220, depth: 0.95, blur: 8, tone: 'text-quantum/60' },
          { die: true, x: '88%', y: '8%', size: 120, depth: 0.25 },
        ]} />
        <div id="unicamp" className="grid items-center gap-10 pb-[16svh] lg:grid-cols-[minmax(0,34rem)_minmax(0,1fr)] lg:gap-16">
          <div className="passage min-w-0">
            <Title>{t(unicamp.title)}</Title>
            <Lead>{t(unicamp.first)}</Lead>
            <UnicampActivities />
            <ChalkNote text={t(unicamp.note)} arrow="right" size={27} className="mt-8" />
          </div>
          <UnicampPhotos />
        </div>

        {/* Abre as três áreas que vêm a seguir: geometria, relatividade e computação quântica. */}
        <div id="pesquisa" className={`${passage} mb-8 lg:mb-0`}>
          <p data-lead className="font-display text-2xl leading-snug font-medium text-balance sm:text-4xl"><Words>{t(unicamp.research)}</Words></p>
        </div>

        <Beat>
          <Title>{t(story.geometry.title)}</Title>
          <Lead>{t(story.geometry.first)}</Lead>
          <div className="glass mt-8 flex flex-col gap-3 p-6 text-lg sm:text-xl"><Tex block>{formulas.metric}</Tex><ChalkNote text={t(story.geometry.metricNote)} arrow="up" size={23} className="-mt-2 mb-2" /><Tex block>{formulas.curvature}</Tex><ChalkNote text={t(story.geometry.curvatureNote)} arrow="up" size={23} className="-mt-2" /></div>
          <p className="mt-6 max-w-md leading-relaxed text-mist">{t(story.geometry.caption)}</p>
        </Beat>
        <Beat>
          <Title>{t(story.relativity.title)}</Title>
          <Lead>{t(story.relativity.first)}</Lead>
          <figure className="glass mt-8 overflow-hidden p-3">
            <img src={blackHole} alt="" width={960} height={540} className="aspect-video w-full rounded-xl object-cover" />
            <div className="flex flex-wrap items-center gap-x-8 gap-y-2 px-3 pt-3 text-xl"><Tex block>{formulas.einstein}</Tex><ChalkNote text={t(story.relativity.note)} arrow="left" size={23} /></div>
            <figcaption className="px-3 pt-2 pb-2 text-sm leading-relaxed text-mist">{t(story.relativity.caption)}</figcaption>
          </figure>
        </Beat>
      </section>

      <section data-scene="3" className={`${column} pt-[30svh]`}>
        <FloatingObjects items={[
          { icon: 'cat', x: '44%', y: '26%', size: 84, depth: 0.4, tone: 'text-[#b39bff]' },
          { icon: 'cat', x: '47%', y: '30%', size: 84, depth: 0.65, blur: 2, tone: 'text-telemetry/60' },
          { icon: 'bolt', x: '92%', y: '58%', size: 64, depth: 0.7, tone: 'text-telemetry' },
          { icon: 'potion', x: '-3%', y: '76%', size: 180, depth: 0.95, blur: 7, tone: 'text-quantum/50' },
        ]} />
        <Beat>
          <Title>{t(story.quantum.title)}</Title>
          <Lead>{t(story.quantum.first)}</Lead>
          <div className="glass mt-8 flex flex-col gap-3 p-6 text-xl sm:text-3xl"><Tex block>{formulas.qubit}</Tex><div className="text-[0.7em] text-mist"><Tex block>{formulas.norm}</Tex></div><ChalkNote text={t(story.quantum.normNote)} arrow="up" size={23} className="-mt-1" /></div>
        </Beat>
        <Beat className="!min-h-[70svh]"><Lead>{t(story.quantum.second)}</Lead></Beat>
      </section>

      <section id="horizonte" data-scene="4" className={`${column} pt-[30svh] pb-[10svh]`}>
        <FloatingObjects items={[
          { icon: 'rocket', x: '43%', y: '62%', size: 100, depth: 0.95, tone: 'text-chalk', mobile: true },
          { icon: 'planet', x: '91%', y: '22%', size: 80, depth: 0.4, tone: 'text-telemetry' },
          { icon: 'heart', x: '94%', y: '78%', size: 150, depth: 0.85, blur: 6, tone: 'text-pixel/50' },
        ]} />
        <Beat><Title>{t(story.horizon.title)}</Title><Lead>{t(story.horizon.first)}</Lead></Beat>
        <div className="grid items-center gap-10 pb-[20svh] lg:grid-cols-[minmax(0,34rem)_minmax(0,1fr)] lg:gap-16">
          <div className="passage min-w-0"><Lead>{t(story.horizon.list)}</Lead><Universities value={campus} onChange={setCampus} /></div>
          <div className="w-full min-w-0 lg:max-w-[38rem] lg:justify-self-end"><CampusMap value={campus} onChange={setCampus} /></div>
        </div>
        <Beat><Lead>{t(story.horizon.second)}</Lead><FlightCard campus={campus} /></Beat>
      </section>
    </main>
  )
}
