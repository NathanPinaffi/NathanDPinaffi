import { useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { useLanguage } from '../lib/language'
import { prefersReducedMotion } from '../lib/motion'
import { stage } from '../lib/stage'

/** Conforto sensorial: para tudo o que se move sozinho. A rolagem continua contando a história. */
export function MotionToggle() {
  const { lang } = useLanguage()
  const [paused, setPaused] = useState(false)
  if (prefersReducedMotion()) return null
  const label = lang === 'pt' ? (paused ? 'Retomar animações' : 'Pausar animações') : (paused ? 'Resume animations' : 'Pause animations')
  return (
    <button
      type="button" aria-label={label} title={label}
      onClick={() => { stage.paused = !paused; document.documentElement.classList.toggle('calm', !paused); setPaused(!paused) }}
      className="glass !fixed right-4 bottom-4 z-40 flex h-11 w-11 cursor-pointer items-center justify-center !rounded-full text-chalk hover:text-pixel lg:right-6 lg:bottom-6"
    >
      {paused ? <Play size={17} /> : <Pause size={17} />}
    </button>
  )
}
