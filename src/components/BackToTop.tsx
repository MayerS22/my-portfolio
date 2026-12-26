'use client'

import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { useTravel } from '@/providers/SmoothScrollProvider'

/** Shows up when the visitor turns back up (or reaches the end) and leaves again on the way down. The ring is the position on the page. */
export default function BackToTop() {
  const [shown, setShown] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const travel = useTravel()
  const reduce = useReducedMotion()

  useEffect(() => {
    let frame = 0
    let turn = window.scrollY // where the current direction started
    let last = turn
    let up = false
    const update = () => {
      frame = 0
      const y = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (y !== last && y < last !== up) {
        up = !up
        turn = last
      }
      last = y
      if (y < window.innerHeight) setShown(false)
      else if (y > max - 80) setShown(true)
      else if (Math.abs(y - turn) > 60) setShown(up)
      button.current?.style.setProperty('--at', String(max > 0 ? y / max : 0))
    }
    const onScroll = () => { frame ||= requestAnimationFrame(update) }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <AnimatePresence>
      {shown && (
        <motion.button
          ref={(el) => {
            button.current = el
            const max = document.documentElement.scrollHeight - window.innerHeight
            el?.style.setProperty('--at', String(max > 0 ? window.scrollY / max : 0))
          }}
          type="button"
          initial={{ opacity: 0, y: reduce ? 0 : 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduce ? 0 : 24 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => travel('top')}
          className="back-to-top no-print"
          aria-label="Back to top"
        >
          <svg viewBox="0 0 56 56" aria-hidden>
            <circle cx="28" cy="28" r="26.5" />
            <circle cx="28" cy="28" r="26.5" pathLength={1} />
          </svg>
          <ArrowUp size={20} aria-hidden />
        </motion.button>
      )}
    </AnimatePresence>
  )
}
