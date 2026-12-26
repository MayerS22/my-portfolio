'use client'

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from '@/lib/gsap'

const LenisContext = createContext<Lenis | null>(null)
export const useLenis = () => useContext(LenisContext)

/**
 * Goes to a section (`#id`) or to the `top`. The page is some fifty screens long, so a far target is not
 * scrolled to: the page fades, lands a little before the target and glides the rest of the way.
 */
export function useTravel() {
  const lenis = useLenis()
  return useCallback((to: string) => {
    const el = to === 'top' ? null : document.querySelector<HTMLElement>(to)
    if (to !== 'top' && !el) return
    const goal = () => (el ? el.getBoundingClientRect().top + window.scrollY : 0)
    if (!lenis) return window.scrollTo({ top: goal(), behavior: 'instant' })
    const glide = { duration: 1.1, easing: (t: number) => 1 - Math.pow(1 - t, 4) }
    const gap = goal() - window.scrollY
    if (Math.abs(gap) < window.innerHeight * 2.5) return lenis.scrollTo(goal(), glide)
    const root = document.documentElement
    if (root.dataset.travel) return
    root.dataset.travel = 'on'
    window.setTimeout(() => {
      lenis.scrollTo(Math.max(0, goal() - Math.sign(gap) * window.innerHeight * 0.6), { immediate: true, force: true })
      window.dispatchEvent(new CustomEvent('stage:jump', { detail: to }))
      delete root.dataset.travel
      lenis.scrollTo(goal(), { ...glide, force: true })
    }, 280)
  }, [lenis])
}

/**
 * Links straight to a section (/#projects): hold the target while late sections change the
 * page height, and let go as soon as the visitor scrolls, clicks or types. Returns the release.
 */
function holdHash(lenis: Lenis | null) {
  const { hash } = window.location
  const releaseOn = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const
  let land = 0
  const release = () => {
    window.clearInterval(land)
    releaseOn.forEach((type) => window.removeEventListener(type, release))
  }
  if (/^#[a-z]+$/.test(hash)) {
    const until = performance.now() + 4000
    releaseOn.forEach((type) => window.addEventListener(type, release, { passive: true }))
    land = window.setInterval(() => {
      const target = document.querySelector<HTMLElement>(hash)
      if (target && Math.abs(target.getBoundingClientRect().top) > 2) {
        if (lenis) {
          lenis.resize()
          lenis.scrollTo(target, { immediate: true, force: true })
        } else target.scrollIntoView({ behavior: 'instant' })
      }
      if (performance.now() > until) release()
    }, 150)
  }
  return release
}

/**
 * Lenis smooth scroll driven by GSAP's ticker so every ScrollTrigger stays
 * frame-perfectly in sync with the smoothed scroll position.
 * Skipped entirely under prefers-reduced-motion (native scroll, triggers still work).
 */
export default function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null)

  // Page height changes (lazy sections, images, filters) shift every trigger below — re-measure.
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>
    let lastHeight = document.body.scrollHeight
    const ro = new ResizeObserver(() => {
      const h = document.body.scrollHeight
      if (h === lastHeight) return
      lastHeight = h
      clearTimeout(t)
      t = setTimeout(() => ScrollTrigger.refresh(), 200)
    })
    ro.observe(document.body)
    return () => { clearTimeout(t); ro.disconnect() }
  }, [])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return holdHash(null)

    const lenis = new Lenis({
      // The one and only smoothing layer. Every ScrollTrigger uses `scrub: true`,
      // so nothing on the page trails behind the scroll. A slightly shorter wheel step keeps chapters calm.
      lerp: 0.09,
      wheelMultiplier: 0.85,
      orientation: 'vertical',
      smoothWheel: true,
    })
    setLenisInstance(lenis)

    const release = holdHash(lenis)

    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      release()
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [])

  return (
    <LenisContext.Provider value={lenisInstance}>
      {children}
    </LenisContext.Provider>
  )
}
