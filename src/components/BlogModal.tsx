import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { blog, type Block, type Post } from '../data/portfolioContent'
import { useLanguage } from '../lib/language'
import { lockScroll } from '../lib/smoothScroll'
import { RichText, Tex } from './Primitives'
import { topicColor, usePostMeta } from './ResearchBlog'

function PostBlock({ block }: { block: Block }) {
  const { t } = useLanguage()
  switch (block.type) {
    case 'heading': return <h3 className="mt-4 font-display text-2xl font-medium">{t(block.text)}</h3>
    case 'math': return <div className="py-2 text-xl"><Tex block>{block.tex}</Tex></div>
    case 'code': return (
      <pre tabIndex={0} aria-label={block.language} className="overflow-x-auto rounded-2xl border border-white/10 bg-black/50 p-5 font-mono text-sm leading-relaxed"><code>{block.code}</code></pre>
    )
    default: return <p className="text-lg leading-[1.75] text-pretty text-[#d3dad5]"><RichText>{t(block.text)}</RichText></p>
  }
}

function Reader({ post, onClose }: { post: Post; onClose: () => void }) {
  const { t } = useLanguage()
  const meta = usePostMeta()(post)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    lockScroll(true)
    panel.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key !== 'Tab') return
      const items = [...panel.current!.querySelectorAll<HTMLElement>('button, a[href], pre[tabindex]')]
      const first = items[0], last = items[items.length - 1]
      const active = document.activeElement
      if (e.shiftKey && (active === first || active === panel.current)) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      lockScroll(false)
      opener?.focus({ preventScroll: true })
    }
  }, [onClose])

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center bg-obsidian/55 backdrop-blur-lg sm:items-center sm:p-8"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <motion.div
        ref={panel} role="dialog" aria-modal="true" aria-labelledby="post-title" tabIndex={-1} data-lenis-prevent
        className="relative max-h-[92svh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-t-3xl border border-white/15 bg-[#0e1118]/88 shadow-[0_40px_120px_-20px_#000,inset_0_1px_0_rgb(255_255_255/0.2)] backdrop-blur-2xl outline-none sm:rounded-3xl"
        initial={{ y: 60, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 40, scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 300, damping: 32 }}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-white/10 bg-[#10141c]/90 py-2 backdrop-blur-xl pr-2 pl-6 sm:pl-12">
          <span className="flex flex-wrap gap-x-5 text-sm">
            <span className={`font-medium ${topicColor[post.topic]}`}>{meta.topic}</span>
            <span className="font-mono text-mist">{post.sample ? t(blog.sample) : meta.date}</span>
          </span>
          <button type="button" onClick={onClose} aria-label={t(blog.close)} className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-mist transition-colors hover:bg-white/10 hover:text-chalk"><X size={22} /></button>
        </div>
        <article className="flex flex-col gap-5 px-6 pt-8 pb-14 sm:px-12 sm:pt-12">
          <h2 id="post-title" className="mb-3 font-display text-3xl font-medium tracking-tight text-balance sm:text-5xl">{t(post.title)}</h2>
          {post.body.map((block, i) => <PostBlock key={i} block={block} />)}
        </article>
      </motion.div>
    </motion.div>
  )
}

export function BlogModal({ post, onClose }: { post: Post | null; onClose: () => void }) {
  const close = useRef(onClose)
  close.current = onClose
  const stable = useRef(() => close.current()).current
  return createPortal(<AnimatePresence>{post && <Reader key={post.slug} post={post} onClose={stable} />}</AnimatePresence>, document.body)
}
