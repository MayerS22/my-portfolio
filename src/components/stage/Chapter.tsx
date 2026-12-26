'use client'

import { useRef, type ReactNode } from 'react'
import { gsap, useGSAP, MQ } from '@/lib/gsap'
import { cn } from '@/lib/utils'
import type { Side } from './scene'
import type { ShapeName } from './shapes'

interface ChapterProps {
  shape: ShapeName
  /** The half of the screen the object takes; the copy takes the other one. */
  side: Extract<Side, 'left' | 'right'>
  children: ReactNode
  className?: string
}

/**
 * One full-screen scene. The copy holds still (CSS sticky, so it is as smooth as native scrolling)
 * while the object beside it takes shape. On phones the object sits above and the copy slides over it.
 */
export default function Chapter({ shape, side, children, className }: ChapterProps) {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MQ.motion, () => {
      gsap.from(ref.current!.querySelectorAll('[data-copy] > *'), {
        y: 28, opacity: 0, duration: 0.9, stagger: 0.07, ease: 'power3.out',
        scrollTrigger: { trigger: ref.current!.querySelector('[data-copy]'), start: 'top 78%', once: true },
      })
    })
  }, { scope: ref })

  return (
    <div ref={ref} data-shape={shape} data-side={side} className={cn('chapter', className)}>
      <div className="chapter-pin container-content">
        <div data-copy className={cn('chapter-copy', side === 'left' && 'lg:ml-auto')}>{children}</div>
      </div>
    </div>
  )
}
