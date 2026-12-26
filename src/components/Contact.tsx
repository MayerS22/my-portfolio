'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, Copy, Send } from 'lucide-react'
import Chapter from './stage/Chapter'
import { confettiBurst } from '@/lib/confetti'
import { gsap, ScrollTrigger, useGSAP, MQ } from '@/lib/gsap'

const EMAIL = 'mayerfrieg@outlook.com'
const NEEDS = ['a website', 'a mobile app', 'a web app', 'a full product, end to end', 'a developer on my team']
const STARTS = ['right away', 'this month', 'in the next few months', 'when the plan is ready']

const LINKS = [
  { label: 'Phone', value: '+20 128 824 4283', href: 'tel:+201288244283' },
  { label: 'LinkedIn', value: 'mayer-frieg', href: 'https://www.linkedin.com/in/mayer-frieg-7a0368226/' },
  { label: 'GitHub', value: 'MayerS22', href: 'https://github.com/MayerS22' },
  { label: 'CV', value: 'Read it as a PDF', href: '/images/Cv/Mayer Frieg CV.pdf' },
]

/** "3:42 PM in Cairo, 7 hours ahead of you." Empty until mounted, because the server doesn't know the visitor's clock. */
function useCairoTime() {
  const [text, setText] = useState('')
  useEffect(() => {
    const update = () => {
      const now = new Date()
      const time = now.toLocaleTimeString('en-US', { timeZone: 'Africa/Cairo', hour: 'numeric', minute: '2-digit' })
      const cairo = new Date(now.toLocaleString('en-US', { timeZone: 'Africa/Cairo' })).getTime()
      const here = new Date(now.toLocaleString('en-US')).getTime()
      const gap = Math.round((cairo - here) / 1800000) / 2
      const hours = `${Math.abs(gap)} ${Math.abs(gap) === 1 ? 'hour' : 'hours'}`
      setText(`${time} in Cairo, ${gap === 0 ? 'the same time as yours' : `${hours} ${gap > 0 ? 'ahead of' : 'behind'} you`}`)
    }
    update()
    const timer = window.setInterval(update, 15000)
    return () => window.clearInterval(timer)
  }, [])
  return text
}

/** The contact form is one sentence. Filling the gaps writes the email. */
function Ask() {
  const [name, setName] = useState('')
  const [need, setNeed] = useState(NEEDS[0])
  const [start, setStart] = useState(STARTS[1])

  const link = useRef<HTMLAnchorElement>(null)

  const who = name.trim()
  const subject = `${need.charAt(0).toUpperCase()}${need.slice(1)}${who ? `, from ${who}` : ''}`
  const body = `Hi Mayer,\n\n${who ? `I'm ${who}. ` : ''}I need ${need} and I'd like to start ${start}.\n\nA few details:\n`
  const href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`

  const celebrate = () => {
    const box = link.current!.getBoundingClientRect()
    if (window.matchMedia(MQ.motion).matches) confettiBurst(box.left + box.width / 2, box.top)
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); link.current?.click() }} className="mt-8">
      <p className="ask">
        Hi Mayer, I&apos;m{' '}
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="your name" aria-label="Your name" autoComplete="name" maxLength={60} />
        . I need{' '}
        <select value={need} onChange={(e) => setNeed(e.target.value)} aria-label="What you need">
          {NEEDS.map((n) => <option key={n}>{n}</option>)}
        </select>{' '}
        and I&apos;d like to start{' '}
        <select value={start} onChange={(e) => setStart(e.target.value)} aria-label="When you would like to start">
          {STARTS.map((s) => <option key={s}>{s}</option>)}
        </select>
        .
      </p>
      <a ref={link} href={href} onClick={celebrate} className="btn-primary btn-md mt-8">
        Write this email <Send size={16} aria-hidden />
      </a>
    </form>
  )
}

function CopyEmail() {
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
    } catch {
      window.location.href = `mailto:${EMAIL}`
      return
    }
    setCopied(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button type="button" data-contact-item onClick={copy} className="reach">
      <span className="reach-label" aria-live="polite">{copied ? 'Copied' : 'Email'}</span>
      <span className="reach-value">{EMAIL}</span>
      {copied ? <Check size={22} aria-hidden /> : <Copy size={20} aria-hidden />}
    </button>
  )
}

/** Closing scenes: a sand globe with Cairo at its centre beside the one-sentence form, then every other way to reach me beside the signature. */
export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null)
  const cairo = useCairoTime()

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MQ.motion, () => {
      gsap.set('[data-contact-item]', { y: 40, opacity: 0 })
      ScrollTrigger.batch('[data-contact-item]', {
        start: 'top 92%',
        onEnter: (batch) => gsap.to(batch, { y: 0, opacity: 1, duration: 0.9, stagger: 0.08, overwrite: true }),
      })
    })
  }, { scope: sectionRef })

  return (
    <section id="contact" ref={sectionRef} className="relative">
      <Chapter shape="globe" side="right">
        <p className="mb-4 min-h-6 text-base tabular-nums" style={{ color: 'var(--text-muted)' }}>{cairo}</p>
        <h2 className="chapter-title chapter-title--hero">From Cairo to wherever you are</h2>
        <Ask />
      </Chapter>

      <div data-shape="signature" data-side="right" data-dim="0.9" className="container-content relative pb-24 pt-[52svh] lg:flex lg:min-h-screen lg:items-center lg:pt-24">
        <div className="lg:w-[50%]">
          <h3 data-contact-item className="film-title mb-8">Or reach me directly</h3>
          <CopyEmail />
          {LINKS.map(({ label, value, href }) => (
            <a key={label} data-contact-item href={href} className="reach" {...(href.startsWith('tel:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>
              <span className="reach-label">{label}</span>
              <span className="reach-value">{value}</span>
              <ArrowUpRight size={22} aria-hidden />
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
