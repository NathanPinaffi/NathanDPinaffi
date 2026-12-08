import { ChalkFilter } from './components/Chalk'
import { ChalkCalculations } from './components/ChalkCalculations'
import { ContinuousCanvas } from './components/ContinuousCanvas'
import { Footer } from './components/Footer'
import { InstagramSection } from './components/InstagramSection'
import { MotionToggle } from './components/MotionToggle'
import { Navbar } from './components/Navbar'
import { NarrativeStream } from './components/NarrativeStream'
import { ResearchBlog } from './components/ResearchBlog'
import { LanguageProvider } from './lib/language'
import { Splash } from './components/Splash'
import { useSmoothScroll } from './lib/smoothScroll'

export default function App() {
  useSmoothScroll()
  return (
    <LanguageProvider>
      <ChalkFilter />
      <ChalkCalculations />
      <ContinuousCanvas />
      <Navbar />
      <NarrativeStream />
      <InstagramSection />
      <ResearchBlog />
      <Footer />
      <MotionToggle />
      <Splash />
    </LanguageProvider>
  )
}
