'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Chapter from './stage/Chapter'
import { cn } from '@/lib/utils'
import { gsap, ScrollTrigger, useGSAP, MQ } from '@/lib/gsap'

export interface Credential {
  title: string
  issuer: string
  date: string
  image: string
  certificateImage?: string
  description?: string
}

interface CredentialsProps {
  certifications: Credential[]
  courses: Credential[]
  onOpen: (image: string, title: string) => void
}

/** The document itself is the tile. Images always keep their own colours. */
function Tile({ item, onOpen }: { item: Credential; onOpen: CredentialsProps['onOpen'] }) {
  const caption = (
    <span className="mt-3 block">
      <span className="block text-base font-semibold leading-snug" style={{ color: 'var(--text-primary)' }}>{item.title}</span>
      <span className="mt-0.5 block text-sm" style={{ color: 'var(--text-muted)' }}>{item.issuer}, {item.date}</span>
    </span>
  )
  if (!item.certificateImage) {
    return (
      <div>
        <span className="cert cert--blank" aria-hidden>
          <Image src={item.image} alt="" width={144} height={72} className="h-[72px] w-auto max-w-[80%] rounded-xl object-contain" loading="lazy" />
        </span>
        {caption}
      </div>
    )
  }
  return (
    <button type="button" onClick={() => onOpen(item.certificateImage!, item.title)} data-cursor="View" aria-label={`View certificate: ${item.title}, ${item.issuer}, ${item.date}`} className="cert-button">
      <span className="cert">
        <Image src={item.certificateImage} alt="" fill className="object-cover" sizes="(max-width: 1023px) 50vw, 36vw" loading="lazy" />
      </span>
      {caption}
    </button>
  )
}

/** A rosette scene that sums it up, then every certificate on the wall. */
export default function Credentials({ certifications, courses, onOpen }: CredentialsProps) {
  const ref = useRef<HTMLDivElement>(null)
  const issuers = [...new Set([...certifications, ...courses].map((c) => c.issuer))]
  const groups = [
    { title: 'Training and internships', items: certifications, cols: 'lg:grid-cols-2' },
    { title: 'Courses', items: courses, cols: 'lg:grid-cols-3' },
  ]

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MQ.motion, () => {
      gsap.set('[data-tile]', { y: 40, opacity: 0 })
      ScrollTrigger.batch('[data-tile]', {
        start: 'top 94%',
        once: true,
        onEnter: (batch) => gsap.to(batch, { y: 0, opacity: 1, duration: 0.9, stagger: 0.08, ease: 'power3.out', overwrite: true }),
      })
    })
  }, { scope: ref })

  return (
    <div ref={ref}>
      <Chapter shape="seal" side="right">
        <h3 className="chapter-title">{certifications.length + courses.length} certificates</h3>
        <p className="mt-6 text-lg leading-relaxed sm:text-xl" style={{ color: 'var(--text-secondary)' }}>
          {certifications.length} from training and internships, {courses.length} from courses, across {issuers.length} issuers.
        </p>
        <ul className="mt-8" aria-label="Issuers">
          {issuers.map((name) => {
            const n = [...certifications, ...courses].filter((c) => c.issuer === name).length
            return (
              <li key={name} className="flex items-baseline justify-between py-2.5 text-lg font-medium" style={{ color: 'var(--text-primary)', borderTop: '1px solid var(--border-hair)' }}>
                {name}
                <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>{n}</span>
              </li>
            )
          })}
        </ul>
      </Chapter>

      <div data-shape="field" data-dim="0.35" className="container-content section space-y-24">
        {groups.map((group) => (
          <div key={group.title} className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <h4 className="text-2xl font-semibold tracking-tight lg:sticky lg:top-24" style={{ color: 'var(--text-primary)' }}>{group.title}</h4>
            </div>
            <ul className={cn('grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:col-span-9', group.cols)}>
              {group.items.map((item) => (
                <li key={item.title} data-tile><Tile item={item} onOpen={onOpen} /></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
