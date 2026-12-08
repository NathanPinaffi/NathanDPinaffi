import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { blog, posts, topics, type Post, type Topic } from '../data/portfolioContent'
import { useLanguage } from '../lib/language'
import { ScrollTrigger } from '../lib/motion'
import { BlogModal } from './BlogModal'
import { FloatingObjects } from './FloatingObjects'

export const topicColor: Record<Topic, string> = {
  geometry: 'text-telemetry', quantum: 'text-[#b39bff]', engineering: 'text-pixel', admissions: 'text-[#afffb6]', updates: 'text-chalk',
}

export function usePostMeta() {
  const { lang, t } = useLanguage()
  return (post: Post) => ({
    topic: t(topics.find((x) => x.id === post.topic)!.label),
    date: new Intl.DateTimeFormat(lang === 'pt' ? 'pt-BR' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(post.date)),
  })
}

export function ResearchBlog() {
  const { t } = useLanguage()
  const meta = usePostMeta()
  const [topic, setTopic] = useState<Topic | 'all'>('all')
  const [open, setOpen] = useState<Post | null>(null)
  const visible = posts.filter((p) => topic === 'all' || p.topic === topic)

  return (
    <section id="news" data-scene="5" className="relative z-20 mx-auto min-h-svh max-w-[1440px] px-5 pt-32 pb-[20svh] sm:px-10 lg:px-16">
      <FloatingObjects items={[
        { die: true, x: '78%', y: '4%', size: 240, depth: 0.3 },
        { icon: 'floppy', x: '95%', y: '52%', size: 120, depth: 0.8, blur: 4, tone: 'text-pixel/60' },
        { icon: 'heart', x: '2%', y: '84%', size: 60, depth: 0.5 },
      ]} />
      <h2 className="font-display text-4xl font-medium tracking-tight sm:text-6xl">{t(blog.title)}</h2>
      <p className="mt-4 text-lg text-mist">{t(blog.intro)}</p>

      <div role="group" aria-label={t(blog.filterLabel)} className="glass mt-10 inline-flex flex-wrap gap-1 p-2 lg:!rounded-full">
        {topics.map((item) => (
          <button
            key={item.id} type="button" aria-pressed={topic === item.id} onClick={() => setTopic(item.id)}
            className={`relative min-h-11 cursor-pointer px-4 text-[0.95rem] font-medium transition-colors ${topic === item.id ? 'text-obsidian' : 'text-mist hover:text-chalk'}`}
          >
            {topic === item.id && <motion.span layoutId="topic" className="absolute inset-0 rounded-full bg-pixel" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
            <span className="relative">{t(item.label)}</span>
          </button>
        ))}
      </div>

      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        <AnimatePresence mode="popLayout" initial={false} onExitComplete={() => ScrollTrigger.refresh()}>
          {visible.map((post, i) => (
            <motion.li
              key={post.slug} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 260, damping: 30 }}
              className={i === 0 ? 'md:col-span-2' : ''}
            >
              <motion.button
                type="button" onClick={() => setOpen(post)} whileHover={{ y: -4 }} whileTap={{ scale: 0.99 }} aria-haspopup="dialog"
                className="glass flex h-full w-full cursor-pointer flex-col items-start gap-3 p-6 text-left sm:p-8"
              >
                <span className="flex w-full flex-wrap justify-between gap-x-6 gap-y-1 text-sm">
                  <span className={`font-medium ${topicColor[post.topic]}`}>{meta(post).topic}</span>
                  <span className="font-mono text-mist">{post.sample ? t(blog.sample) : meta(post).date}</span>
                </span>
                <span className={`mt-4 font-display font-medium tracking-tight text-balance ${i === 0 ? 'text-3xl sm:text-5xl' : 'text-2xl sm:text-3xl'}`}>{t(post.title)}</span>
                <span className="max-w-xl leading-relaxed text-mist sm:text-lg">{t(post.summary)}</span>
              </motion.button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {visible.length === 0 && <p className="mt-8 text-mist">{t(blog.empty)}</p>}

      <BlogModal post={open} onClose={() => setOpen(null)} />
    </section>
  )
}
