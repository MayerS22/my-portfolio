'use client'

import { useRef, useState, useCallback, useEffect } from 'react'
import { ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react'
import Image from 'next/image'
import AnimatedModal from './motion/AnimatedModal'
import Chapter from './stage/Chapter'
import { useLenis } from '@/providers/SmoothScrollProvider'
import { gsap, ScrollTrigger, useGSAP, MQ } from '@/lib/gsap'
import { cn } from '@/lib/utils'

export interface FreelanceProject {
  id: number
  title: string
  client: string
  description: string
  image: string
  images: string[]
  technologies: string[]
  duration?: string
  liveUrl: string
  githubUrl: string
  category: string
}

/** `shown` picks which of `images` appear in the row; the viewer has all of them. */
const products: (FreelanceProject & { shown: number[]; ratio: string })[] = [
  {
    id: 1, title: 'Consumer Website', client: 'SafetyZone',
    description: 'Modern consumer-facing website with real-time safety reporting, emergency services integration, and responsive design.',
    image: '/images/safetyZoneWebsite/1.png',
    images: ['/images/safetyZoneWebsite/1.png', '/images/safetyZoneWebsite/4.png', '/images/safetyZoneWebsite/2.png', '/images/safetyZoneWebsite/3.png', '/images/safetyZoneWebsite/5.png'],
    shown: [0, 1, 2], ratio: '3835 / 2200',
    technologies: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Firebase'],
    duration: '2 months', liveUrl: 'https://safetyzoone.com/', githubUrl: '#', category: 'Web',
  },
  {
    id: 4, title: 'Provider Website', client: 'SafetyZone',
    description: 'The workspace for fire safety companies: registration and verification, client requests, price offers, maintenance schedules, staff and wallet, in Arabic and English.',
    image: '/images/safetyZoneProviderWebsite/home.webp',
    images: ['/images/safetyZoneProviderWebsite/home.webp', '/images/safetyZoneProviderWebsite/schedule.webp', '/images/safetyZoneProviderWebsite/profile.webp', '/images/safetyZoneProviderWebsite/register.webp'],
    shown: [0, 1, 2], ratio: '2880 / 1652',
    technologies: ['Next.js', 'React', 'Tailwind CSS'],
    liveUrl: 'https://provider.safetyzoone.com/', githubUrl: '#', category: 'Web',
  },
  {
    id: 2, title: 'Consumer App', client: 'SafetyZone',
    description: 'Mobile app with real-time safety reporting, emergency services, incident tracking, and direct communication with civil defense.',
    image: '/images/safetyZoneConsumer/0.png',
    images: ['/images/safetyZoneConsumer/0.png', '/images/safetyZoneConsumer/1.png', '/images/safetyZoneConsumer/2.png', '/images/safetyZoneConsumer/10.png', '/images/safetyZoneConsumer/7.png', '/images/safetyZoneConsumer/3.png', '/images/safetyZoneConsumer/4.png', '/images/safetyZoneConsumer/5.png'],
    shown: [0, 1, 2, 3, 4], ratio: '375 / 812',
    technologies: ['Flutter', 'Firebase', 'Dart', 'REST APIs'],
    duration: '3 months', liveUrl: '#', githubUrl: '#', category: 'Mobile',
  },
  {
    id: 3, title: 'Provider App', client: 'SafetyZone',
    description: 'Provider-facing mobile app with real-time incident management, emergency response coordination, and dispatch center communication.',
    image: '/images/SaftyZoneprovider/HomePage.png',
    images: ['/images/SaftyZoneprovider/HomePage.png', '/images/SaftyZoneprovider/Offers.png', '/images/SaftyZoneprovider/chats.png', '/images/SaftyZoneprovider/PendingScreen.png', '/images/SaftyZoneprovider/BasicInfo.png', '/images/SaftyZoneprovider/SaftyZone.png'],
    shown: [0, 1, 3], ratio: '1017 / 1775',
    technologies: ['Flutter', 'Firebase', 'Dart', 'Socket.io'],
    duration: '4 months', liveUrl: '#', githubUrl: '#', category: 'Mobile',
  },
]

export default function Freelance() {
  const ref = useRef<HTMLElement>(null)
  const [selectedProject, setSelectedProject] = useState<FreelanceProject | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const lenis = useLenis()

  const openModal = useCallback((project: FreelanceProject, index: number) => {
    setSelectedProject(project)
    setCurrentImageIndex(index)
    setIsModalOpen(true)
  }, [])

  const closeModal = useCallback(() => {
    setIsModalOpen(false)
    setSelectedProject(null)
  }, [])

  const goToNextImage = useCallback(() => {
    setSelectedProject((p) => {
      if (!p) return p
      setCurrentImageIndex((prev) => (prev + 1) % p.images.length)
      return p
    })
  }, [])

  const goToPrevImage = useCallback(() => {
    setSelectedProject((p) => {
      if (!p) return p
      setCurrentImageIndex((prev) => (prev - 1 + p.images.length) % p.images.length)
      return p
    })
  }, [])

  // Carousel arrow-key nav (Escape + overlay handled by AnimatedModal)
  useEffect(() => {
    if (!isModalOpen) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goToNextImage()
      if (e.key === 'ArrowLeft') goToPrevImage()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [isModalOpen, goToNextImage, goToPrevImage])


  // One row per product (wide screens): CSS sticky holds the row while scroll moves it sideways,
  // one pixel for one pixel, then the page carries on to the next row. Everything else swipes natively.
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MQ.desktopMotion, () => {
      const films = gsap.utils.toArray<HTMLElement>('[data-film]')
      const trackOf = (film: HTMLElement) => film.querySelector<HTMLElement>('[data-track]')!
      const distance = (film: HTMLElement) => Math.max(0, trackOf(film).scrollWidth - document.documentElement.clientWidth)
      const size = () => films.forEach((film) => { film.style.height = `${window.innerHeight + distance(film)}px` })
      size()
      ScrollTrigger.addEventListener('refreshInit', size)
      films.forEach((film) => {
        gsap.to(trackOf(film), {
          x: () => -distance(film),
          ease: 'none',
          scrollTrigger: { trigger: film, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
        })
      })
      return () => {
        ScrollTrigger.removeEventListener('refreshInit', size)
        films.forEach((film) => { film.style.height = '' })
      }
    })
  }, { scope: ref })

  /** Keyboard focus: scroll the page so that the focused screenshot is inside the row. */
  const revealShot = useCallback((el: HTMLElement) => {
    const film = el.closest<HTMLElement>('[data-film]')
    if (!film?.style.height) return
    const track = film.querySelector<HTMLElement>('[data-track]')!
    const left = el.getBoundingClientRect().left - track.getBoundingClientRect().left - window.innerWidth * 0.08
    const max = film.offsetHeight - window.innerHeight
    const y = film.getBoundingClientRect().top + window.scrollY + Math.min(max, Math.max(0, left))
    if (lenis) lenis.scrollTo(y, { immediate: true })
    else window.scrollTo({ top: y })
  }, [lenis])

  return (
    <section id="freelance" ref={ref} className="relative" aria-label="SafetyZone, freelance">
      <Chapter shape="flame" side="right">
        <p className="mb-4 text-base" style={{ color: 'var(--text-muted)' }}>Freelance, Sep 2025 – Present</p>
        <h3 className="chapter-title">SafetyZone</h3>
        <p className="mt-6 text-lg font-semibold sm:text-xl" style={{ color: 'var(--text-primary)' }}>
          A safety &amp; emergency platform, from concept to launch
        </p>
        <p className="mt-4 text-base leading-relaxed sm:text-lg" style={{ color: 'var(--text-secondary)' }}>
          A multi-platform product suite, with a website and an app for consumers and another pair for providers, delivering real-time safety
          reporting, emergency services, and dispatch coordination. Four deliverables, one connected experience, and I still work on it today.
        </p>
        <div className="mt-8">
          <a href="https://safetyzoone.com/" target="_blank" rel="noopener noreferrer" className="btn-primary btn-md">
            Visit the site <ExternalLink size={16} aria-hidden />
          </a>
        </div>
      </Chapter>

      <div data-shape="field" data-dim="0.35">
        {products.map((product) => (
          <article key={product.id} data-film className="film">
            <div className="film-pin">
              <div data-track className="film-track film-product">
                <div className="film-copy">
                  <p className="text-base" style={{ color: 'var(--text-muted)' }}>{[product.category, product.duration].filter(Boolean).join(', ')}</p>
                  <h4 className="film-title">{product.title}</h4>
                  <p className="mt-5 text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{product.description}</p>
                  <p className="mt-4 text-sm" style={{ color: 'var(--text-muted)' }}>{product.technologies.join(', ')}</p>
                  {product.liveUrl !== '#' && (
                    <a href={product.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-primary btn-md mt-7">
                      Visit the site <ExternalLink size={16} aria-hidden />
                    </a>
                  )}
                </div>
                <div className="film-shots no-scrollbar">
                  {product.shown.map((index, n) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => openModal(product, index)}
                      onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) revealShot(e.currentTarget) }}
                      aria-label={`${product.title}, open screenshot ${n + 1} of ${product.shown.length}`}
                      data-cursor="View"
                      className={cn('film-shot', product.category === 'Web' && 'film-shot--wide')}
                      style={{ aspectRatio: product.ratio }}
                    >
                      <Image src={product.images[index]} alt="" fill className="object-cover object-top" sizes={product.category === 'Web' ? '(max-width: 1023px) 86vw, 1100px' : '(max-width: 1023px) 60vw, 420px'} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Carousel modal (reuses AnimatedModal for overlay / Escape / body-lock) */}
      <AnimatedModal isOpen={isModalOpen} onClose={closeModal} className="max-w-5xl">
        {selectedProject && (
          <div className="glass-panel rounded-2xl overflow-hidden">
            <div className="relative h-[50vh] sm:h-[65vh]" style={{ background: 'var(--bg-tertiary)' }}>
              <Image src={selectedProject.images[currentImageIndex] || selectedProject.image} alt={selectedProject.title} fill className="object-contain" priority sizes="100vw" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 p-4 sm:p-5">
              <div>
                <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>{selectedProject.title}</h3>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{[selectedProject.client, selectedProject.duration].filter(Boolean).join(', ')}</p>
              </div>
              {selectedProject.images.length > 1 && (
                <div className="flex items-center gap-2">
                  <button onClick={goToPrevImage} className="touch-target grid place-items-center rounded-full border" style={{ color: 'var(--text-primary)', borderColor: 'var(--card-border)' }} aria-label="Previous image"><ChevronLeft size={22} /></button>
                  <span className="min-w-14 text-center text-sm tabular-nums" style={{ color: 'var(--text-secondary)' }} aria-live="polite">{currentImageIndex + 1} / {selectedProject.images.length}</span>
                  <button onClick={goToNextImage} className="touch-target grid place-items-center rounded-full border" style={{ color: 'var(--text-primary)', borderColor: 'var(--card-border)' }} aria-label="Next image"><ChevronRight size={22} /></button>
                </div>
              )}
            </div>
          </div>
        )}
      </AnimatedModal>
    </section>
  )
}
