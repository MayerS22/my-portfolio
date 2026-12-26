'use client'

import Image from 'next/image'
import { useRef } from 'react'
import { ArrowUpRight, Github } from 'lucide-react'
import { gsap, MQ, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { cn } from '@/lib/utils'

/**
 * What plays inside the frame. `page`: one long web page cut in slices, scrolled continuously.
 * `desktop` and `phone`: whole app screens, one after the other. `w` and `h` are the size of one picture.
 */
interface Screen { kind: 'page' | 'desktop' | 'phone'; url?: string; w: number; h: number; shots: string[] }

interface Project {
  id: number
  title: string
  description: string
  technologies: string[]
  liveUrl: string
  githubUrl: string
  /** `tile` is the logo's own background colour; `width` is how much of the tile it fills (100% = a full-bleed picture). */
  logo: { src: string; tile: string; width: string }
  screen?: Screen
}

const shots = (name: string, count: number) => Array.from({ length: count }, (_, i) => `/images/live/${name}-${i + 1}.webp`)

/** The three SafetyZone products have their own scenes in Freelance, so they are not repeated here. */
const projects: Project[] = [
  { id: 1, screen: { kind: 'page', url: 'graceehr.com', w: 1190, h: 2535, shots: shots('grace', 2) }, logo: { src: '/images/logos/grace.svg', tile: '#142a1f', width: '72%' }, title: "Grace App", description: "AI-powered practice-management SaaS for Canadian mental-health professionals. Built most of the UI and API integration, owned the appointment-scheduling module (availability checks, conflict detection), booking links and waitlist, and built AI features: live session transcription and AI session summaries using OpenAI and Gemini on an event-driven Google Cloud pipeline.", technologies: ["Next.js", "NestJS", "TypeScript", "PostgreSQL", "Redis", "Python", "GCP", "OpenAI", "Gemini"], githubUrl: "#", liveUrl: "https://www.graceehr.com/" },
  { id: 2, screen: { kind: 'desktop', url: 'MayerHub', w: 1800, h: 1125, shots: shots('mayerhub', 5) }, logo: { src: '/images/logos/mayerhub.png', tile: '#010407', width: '84%' }, title: "MayerHub", description: "My all-in-one personal life manager: tasks, finances, calendar, notes, journal, health and reports, with AI-powered features like a smart food tracker and expense tracking. Shipped as a web app plus desktop installers for Windows, macOS and Linux on one shared backend.", technologies: ["Next.js", "TypeScript", "AI APIs", "Desktop"], githubUrl: "#", liveUrl: "https://mayer-rise-up.vercel.app" },
  { id: 4, screen: { kind: 'page', url: 'AutoInsight', w: 1265, h: 1815, shots: shots('autoinsight', 2) }, logo: { src: '/images/logos/autoinsight.png', tile: '#ffffff', width: '84%' }, title: "AutoInsight", description: "Graduation project (A+): a platform that turns company data into cleaned datasets, ML forecasts and chatbot answers for layoff planning. I built the frontend dashboard in a 5-person team.", technologies: ["React", "Vite", "Python", "ML"], githubUrl: "https://github.com/MayerS22/AutoInsight", liveUrl: "#" },
  { id: 5, logo: { src: '/images/logos/mini-instapay.svg', tile: '#ffffff', width: '38%' }, title: "Mini-Instapay", description: "Microservices P2P payment platform with JWT auth, transaction history, RabbitMQ-driven notifications and financial reports. I built the React/Tailwind frontend in a 4-person team.", technologies: ["React", "Tailwind CSS", "Node.js", "MongoDB", "RabbitMQ", "Docker"], githubUrl: "#", liveUrl: "#" },
  { id: 8, screen: { kind: 'phone', w: 540, h: 1140, shots: shots('speedo', 5) }, logo: { src: '/images/logos/speedo.png', tile: '#673a44', width: '40%' }, title: "Speedo Transfer", description: "Money-transfer app built during my Banque Misr internship. I built the frontend with my team: screens, UI components and navigation in Jetpack Compose, connected to REST APIs.", technologies: ["Kotlin", "Jetpack Compose", "Material Design", "REST APIs"], githubUrl: "https://github.com/MayerS22/speedoo", liveUrl: "#" },
  { id: 9, screen: { kind: 'phone', w: 540, h: 1200, shots: shots('checko', 5) }, logo: { src: '/images/logos/checko.png', tile: '#ffffff', width: '42%' }, title: "Checko", description: "Full-stack mobile todo with intelligent insights.", technologies: ["React Native", "Firebase", "TypeScript"], githubUrl: "https://github.com/MayerS22/Checko", liveUrl: "#" },
  { id: 10, logo: { src: '/images/ecommerce-app.jpg', tile: '#ffffff', width: '100%' }, title: "E-Commerce", description: "Mobile e-commerce with real-time data.", technologies: ["Flutter", "Firebase", "Dart"], githubUrl: "https://github.com/MayerS22/E-commerce-Mobile-App", liveUrl: "#" },
]

const live = projects.filter((p): p is Project & { screen: Screen } => Boolean(p.screen))
const others = projects.filter((p) => !p.screen)

const hasLink = (url?: string) => Boolean(url && url !== '#')

/** The product's real logo, untouched, on its own background. */
function LogoTile({ project, className }: { project: Project; className?: string }) {
  const { src, tile, width } = project.logo
  const bleed = width === '100%'
  return (
    <div className={cn('logo-tile', className)} style={{ background: tile }}>
      <div className="relative" style={{ width, height: bleed ? '100%' : '76%' }}>
        <Image src={src} alt={`${project.title} logo`} fill unoptimized={src.endsWith('.svg')} className={bleed ? 'object-cover' : 'object-contain'} sizes="(max-width: 1023px) 90vw, 40vw" />
      </div>
    </div>
  )
}

function Details({ project }: { project: Project }) {
  return (
    <>
      <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{project.description}</p>
      <p className="mt-4 text-sm" style={{ color: 'var(--text-muted)' }}>{project.technologies.join(', ')}</p>
      <div className="mt-6 flex flex-wrap items-center gap-3 empty:hidden">
        {hasLink(project.liveUrl) && (
          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-primary btn-md">
            Visit {project.title} <ArrowUpRight size={16} aria-hidden />
          </a>
        )}
        {hasLink(project.githubUrl) && (
          <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="btn-quiet btn-md">
            <Github size={16} aria-hidden /> Source code
          </a>
        )}
      </div>
    </>
  )
}

/** A browser, a desktop window or a phone with the real product inside. */
function LiveScreen({ title, screen }: { title: string; screen: Screen }) {
  const { kind, url, w, h, shots: pictures } = screen
  return (
    <div className={cn('live-frame', `live-frame--${kind}`)}>
      {kind !== 'phone' && (
        <div className="live-bar" aria-hidden>
          <span /><span /><span />
          <p>{url}</p>
        </div>
      )}
      <div data-view className="live-view" style={kind === 'phone' ? { aspectRatio: `${w} / ${h}` } : undefined}>
        <div data-strip className="live-strip">
          {pictures.map((src, i) => (
            <Image key={src} src={src} alt={i === 0 ? `${title}, the real product on screen` : ''} width={w} height={h} unoptimized loading="lazy" />
          ))}
        </div>
      </div>
      <i data-thumb className="live-thumb" aria-hidden />
    </div>
  )
}

/**
 * One held scene per product: the page's own scroll drives the product on screen.
 * Phones play it while the frame passes by. Under reduced motion the frame scrolls by hand.
 */
export default function Projects() {
  const ref = useRef<HTMLElement>(null)

  useGSAP(() => {
    const scenes = gsap.utils.toArray<HTMLElement>('[data-live]').map((el) => ({
      el,
      kind: el.dataset.live as Screen['kind'],
      view: el.querySelector<HTMLElement>('[data-view]')!,
      strip: el.querySelector<HTMLElement>('[data-strip]')!,
      thumb: el.querySelector<HTMLElement>('[data-thumb]')!,
      frame: el.querySelector<HTMLElement>('.live-frame')!,
    }))
    type Scene = (typeof scenes)[number]

    // Fetch a product's pictures shortly before it arrives, so none pops in while it plays.
    scenes.forEach(({ el, strip }) => {
      ScrollTrigger.create({
        trigger: el, start: 'top bottom+=1500', once: true,
        onEnter: () => strip.querySelectorAll('img').forEach((img) => { img.loading = 'eager' }),
      })
    })

    const distance = ({ kind, view, strip }: Scene) =>
      Math.max(0, kind === 'phone' ? strip.scrollWidth - view.clientWidth : strip.offsetHeight - view.clientHeight)

    /** The product's own movement: one steady scroll for a web page, screen by screen for an app. */
    const play = (scene: Scene, scrollTrigger: ScrollTrigger.Vars, limit = () => Infinity) => {
      const { kind, strip, thumb } = scene
      const tl = gsap.timeline({ scrollTrigger: { ...scrollTrigger, scrub: true, invalidateOnRefresh: true }, defaults: { ease: 'none' } })
      if (kind === 'page') {
        tl.to(strip, { y: () => -Math.min(distance(scene), limit()), duration: 1 })
      } else {
        const last = strip.children.length - 1
        for (let i = 1; i <= last; i++) {
          tl.to(strip, { [kind === 'phone' ? 'x' : 'y']: () => (-distance(scene) * i) / last, duration: 1, ease: 'power2.inOut' }, (i - 1) * 1.6 + 0.4)
        }
        tl.to({}, { duration: 0.4 })
      }
      tl.fromTo(thumb, { scaleY: 0.04 }, { scaleY: 1, duration: tl.duration() }, 0)
    }

    const mm = gsap.matchMedia()
    mm.add(MQ.desktopMotion, () => {
      const travel = (s: Scene) =>
        s.kind === 'page' ? Math.min(distance(s), window.innerHeight * 2.8) : (s.strip.children.length - 1) * window.innerHeight * 0.6
      const size = () => scenes.forEach((s) => { s.el.style.height = `${window.innerHeight + travel(s)}px` })
      size()
      ScrollTrigger.addEventListener('refreshInit', size)
      scenes.forEach((s) => {
        play(s, { trigger: s.el, start: 'top top', end: 'bottom bottom' })
        gsap.fromTo(s.frame, { y: 90, scale: 0.94 }, { y: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: s.el, start: 'top 85%', end: 'top top', scrub: true } })
      })
      return () => {
        ScrollTrigger.removeEventListener('refreshInit', size)
        scenes.forEach((s) => { s.el.style.height = '' })
      }
    })
    mm.add(MQ.mobileMotion, () => {
      scenes.forEach((s) => play(s, { trigger: s.view, start: 'top 75%', end: 'bottom 15%' }, () => s.view.clientHeight * 3))
    })
  }, { scope: ref })

  return (
    <section id="projects" ref={ref} className="relative" aria-labelledby="projects-title">
      <h2 id="projects-title" className="sr-only">Projects</h2>

      <div data-shape="field" data-dim="0.35">
        {live.map((p) => (
          <article key={p.id} data-live={p.screen.kind} className="live">
            <div className={cn('live-pin', p.screen.kind === 'phone' && 'live-pin--phone')}>
              <div className="live-copy">
                <LogoTile project={p} className="live-logo" />
                <h3 className="film-title mb-5">{p.title}</h3>
                <Details project={p} />
              </div>
              <LiveScreen title={p.title} screen={p.screen} />
            </div>
          </article>
        ))}

        <div className="container-content section grid gap-x-12 gap-y-16 md:grid-cols-2">
          {others.map((p) => (
            <article key={p.id}>
              <LogoTile project={p} />
              <h3 className="mb-4 mt-7 text-3xl font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>{p.title}</h3>
              <Details project={p} />
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
