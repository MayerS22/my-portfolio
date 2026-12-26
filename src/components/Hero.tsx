'use client'

import { ArrowRight, Copy, Check } from '@phosphor-icons/react'
import { useState } from 'react'
import { useLenis } from '@/providers/SmoothScrollProvider'
import Chapter from './stage/Chapter'

const EMAIL = 'mayerfrieg@outlook.com'
const EMAIL_HREF = `mailto:${EMAIL}?subject=Project%20inquiry`

/** Proof that sits right under the CTA. Every item is backed by work shown further down the page. */
const PROOF = [
  { value: '3', label: 'products live in production' },
  { value: 'Grace', label: 'shipping at QueenSoft since June 2025' },
  { value: 'SafetyZone', label: 'two websites, two Flutter apps' },
]

/** Opening scene: one promise, one primary action, and a signature made of sand. */
export default function Hero() {
  const lenis = useLenis()
  const [copied, setCopied] = useState(false)

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
      setTimeout(() => setCopied(false), 2400)
    } catch {
      window.location.href = EMAIL_HREF
    }
  }

  const toWork = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    if (lenis) lenis.scrollTo('#projects', { offset: -16 })
    else document.getElementById('projects')?.scrollIntoView()
  }

  return (
    <section id="home" className="relative">
      {/* Shown only when the browser has no WebGL */}
      <div className="stage-fallback" aria-hidden>Mayer Frieg</div>

      <Chapter shape="signature" side="right" className="chapter--first">
        <p className="mb-6 inline-flex items-center gap-2 text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
          <span className="h-2 w-2 rounded-full" style={{ background: 'var(--live)' }} aria-hidden />
          Available for new projects
        </p>

        <h1 className="chapter-title chapter-title--hero">
          Web and mobile apps, built end to end by one engineer
        </h1>

        <p className="mt-6 max-w-[34rem] text-base sm:text-lg" style={{ color: 'var(--text-secondary)' }}>
          I&apos;m Mayer, a full stack developer in Cairo. At QueenSoft I build the scheduling system and
          AI session notes inside Grace. For SafetyZone I shipped two websites and two Flutter apps.
        </p>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
          <a href={EMAIL_HREF} className="btn-primary btn-md">
            Email me about your project
            <ArrowRight size={18} weight="bold" aria-hidden />
          </a>
          <a href="#projects" onClick={toWork} className="link-arrow self-start text-base sm:self-auto">
            See my work
            <ArrowRight size={16} weight="bold" aria-hidden />
          </a>
        </div>

        <div className="mt-4 flex items-center gap-2 text-sm" style={{ color: 'var(--text-muted)' }}>
          <span>or copy</span>
          <button
            type="button"
            onClick={copyEmail}
            className="nav-link inline-flex items-center gap-2 rounded-lg px-2 py-1 font-medium"
            style={{ color: 'var(--text-secondary)' }}
            aria-label={`Copy email address ${EMAIL}`}
          >
            {EMAIL}
            {copied ? <Check size={14} weight="bold" aria-hidden /> : <Copy size={14} aria-hidden />}
          </button>
          <span role="status" className="sr-only">{copied ? 'Email address copied' : ''}</span>
          {copied && <span aria-hidden style={{ color: 'var(--text-primary)' }}>Copied</span>}
        </div>

        <dl className="mt-10 grid grid-cols-3 gap-4 pt-6 sm:gap-6" style={{ borderTop: '1px solid var(--border-hair)' }}>
          {PROOF.map((p) => (
            <div key={p.value}>
              <dt className="text-base font-semibold sm:text-xl" style={{ color: 'var(--text-primary)' }}>{p.value}</dt>
              <dd className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>{p.label}</dd>
            </div>
          ))}
        </dl>
      </Chapter>
    </section>
  )
}
