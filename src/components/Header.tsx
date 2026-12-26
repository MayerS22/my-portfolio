'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Sun, Moon } from '@phosphor-icons/react'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { useTheme } from './ThemeProvider'
import { cn } from '@/lib/utils'
import { gsap, ScrollTrigger, useGSAP, MQ } from '@/lib/gsap'
import { useTravel } from '@/providers/SmoothScrollProvider'

const EASE = [0.22, 1, 0.36, 1] as const
const EMAIL_HREF = 'mailto:mayerfrieg@outlook.com?subject=Project%20inquiry'

/** Each nav item owns one or more page sections, so the active state follows the scroll. */
const navItems = [
  { name: 'About', href: '#about', sections: ['about', 'skills'] },
  { name: 'Experience', href: '#experience', sections: ['experience'] },
  { name: 'Work', href: '#projects', sections: ['projects'] },
  { name: 'Contact', href: '#contact', sections: ['contact'] },
]
const SECTION_ORDER = ['home', 'about', 'skills', 'experience', 'projects', 'contact']

export default function Header() {
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('home')
  const { theme, toggleTheme } = useTheme()
  const travel = useTravel()
  const reduce = useReducedMotion()
  const menuRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const menuOpenRef = useRef(false)
  menuOpenRef.current = isMobileOpen

  useFocusTrap(menuRef, isMobileOpen)

  // Active section: the last section whose top has crossed 40% of the viewport (rect based, pin safe).
  const updateActive = useCallback(() => {
    let next = 'home'
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 50) next = 'contact'
    else {
      const line = window.innerHeight * 0.4
      for (let i = SECTION_ORDER.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTION_ORDER[i])
        if (el && el.getBoundingClientRect().top <= line) { next = SECTION_ORDER[i]; break }
      }
    }
    setActiveSection((prev) => (prev === next ? prev : next))
  }, [])

  // Hide on scroll down, return on scroll up (motion allowed only).
  useGSAP(() => {
    const bar = barRef.current!
    const mm = gsap.matchMedia()
    let hide: gsap.core.Tween | undefined
    mm.add(MQ.motion, () => {
      gsap.from(bar, { y: -24, opacity: 0, duration: 0.7, delay: 0.1, ease: 'power3.out' })
      hide = gsap.to(bar, { yPercent: -160, duration: 0.5, ease: 'power3.inOut', paused: true })
    })
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        updateActive()
        if (!hide) return
        if (menuOpenRef.current || self.scroll() < 200 || self.direction === -1) hide.reverse()
        else hide.play()
      },
    })
    return () => { st.kill(); mm.revert() }
  }, { dependencies: [updateActive] })

  useEffect(() => {
    document.body.style.overflow = isMobileOpen ? 'hidden' : ''
    if (!isMobileOpen) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsMobileOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [isMobileOpen])

  const goTo = (href: string) => {
    setIsMobileOpen(false)
    travel(href === '#home' ? 'top' : href)
  }

  // Modifier clicks (new tab / window) keep their native behaviour.
  const onNavClick = (e: React.MouseEvent, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    goTo(href)
  }

  const isActive = (item: (typeof navItems)[number]) => item.sections.includes(activeSection)

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-3 pointer-events-none">
        <div
          ref={barRef}
          className="nav-float pointer-events-auto flex items-center gap-1 rounded-full p-1"
        >
          {/* Wordmark */}
          <a
            href="#home"
            onClick={(e) => onNavClick(e, '#home')}
            className="nav-link flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold"
            style={{ color: 'var(--text-primary)' }}
            aria-label="Mayer Frieg, back to top"
          >
            <span className="h-2 w-2 rounded-full" style={{ background: 'var(--live)' }} aria-hidden />
            Mayer Frieg
          </a>

          {/* Desktop links */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
            {navItems.map((item) => {
              const active = isActive(item)
              return (
                <a
                  key={item.name}
                  href={item.href}
                  aria-current={active ? 'location' : undefined}
                  onClick={(e) => onNavClick(e, item.href)}
                  className={cn('nav-link rounded-full px-3 py-2 text-sm font-medium', active && 'nav-link--active')}
                >
                  {item.name}
                </a>
              )
            })}
          </nav>

          <button
            type="button"
            onClick={toggleTheme}
            className="nav-link hidden md:flex h-9 w-9 items-center justify-center rounded-full"
            aria-label={`Switch to ${theme !== 'light' ? 'light' : 'dark'} theme`}
          >
            {theme !== 'light' ? <Sun size={16} weight="bold" /> : <Moon size={16} weight="bold" />}
          </button>

          <a href={EMAIL_HREF} className="btn-primary btn-sm hidden sm:inline-flex">
            Hire me
          </a>

          {/* Mobile toggle: two lines that fold into an X */}
          <button
            type="button"
            onClick={() => setIsMobileOpen((v) => !v)}
            className="nav-link md:hidden relative flex h-10 w-10 items-center justify-center rounded-full"
            aria-label={isMobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileOpen}
            aria-controls="mobile-menu"
          >
            <motion.span
              className="absolute h-0.5 w-4 rounded-full"
              style={{ background: 'var(--text-primary)' }}
              animate={isMobileOpen ? { y: 0, rotate: 45 } : { y: -3, rotate: 0 }}
              transition={{ duration: reduce ? 0 : 0.5, ease: EASE }}
            />
            <motion.span
              className="absolute h-0.5 w-4 rounded-full"
              style={{ background: 'var(--text-primary)' }}
              animate={isMobileOpen ? { y: 0, rotate: -45 } : { y: 3, rotate: 0 }}
              transition={{ duration: reduce ? 0 : 0.5, ease: EASE }}
            />
          </button>
        </div>
      </header>

      {/* Mobile: full height panel, links arrive in reading order */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            ref={menuRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="mobile-panel fixed inset-0 z-40 md:hidden flex flex-col px-6 pt-24 pb-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <nav className="flex flex-col gap-2" aria-label="Mobile">
              {[{ name: 'Home', href: '#home', sections: ['home'] }, ...navItems].map((item, i) => {
                const active = isActive(item)
                return (
                  <motion.a
                    key={item.name}
                    href={item.href}
                    aria-current={active ? 'location' : undefined}
                    onClick={(e) => onNavClick(e, item.href)}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.06, 0.4), duration: 0.5, ease: EASE }}
                    className="flex items-center justify-between rounded-xl py-3 text-3xl font-semibold"
                    style={{ color: active ? 'var(--text-primary)' : 'var(--text-muted)' }}
                  >
                    {item.name}
                    {active && <span className="h-2 w-2 rounded-full" style={{ background: 'var(--accent-primary)' }} aria-hidden />}
                  </motion.a>
                )
              })}
            </nav>

            <motion.div
              className="mt-auto flex flex-col gap-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.5, ease: EASE }}
            >
              <a href={EMAIL_HREF} className="btn-primary btn-md w-full" onClick={() => setIsMobileOpen(false)}>
                Email me about your project
              </a>
              <button type="button" onClick={toggleTheme} className="btn-quiet btn-md w-full">
                {theme !== 'light' ? <Sun size={18} weight="bold" /> : <Moon size={18} weight="bold" />}
                {theme !== 'light' ? 'Light theme' : 'Dark theme'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
