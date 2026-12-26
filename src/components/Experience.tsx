'use client'

import { Fragment, useState, useCallback, type ReactNode } from 'react'
import Image from 'next/image'
import AnimatedModal from './motion/AnimatedModal'
import Credentials from './Credentials'
import Chapter from './stage/Chapter'
import type { ShapeName } from './stage/shapes'

interface Role {
  title: string
  company: string
  location: string
  period: string
  description: string
  technologies: string[]
  image: string
  shape: ShapeName
  side: 'left' | 'right'
}

const experiences: Role[] = [
    { title: 'Software Engineer – Full Stack', company: 'QueenSoft', location: 'Egypt', period: 'July 2025 – Present', description: 'Building Grace App, an AI-powered practice-management SaaS for Canadian mental-health professionals. Built most of the UI and API integration, single-handedly owned the appointment-scheduling module (availability checks and conflict detection), booking links and waitlist, and built AI session features (live transcription and session summaries) on Google Cloud.', technologies: ['Next.js', 'Nest.js', 'TypeScript', 'PostgreSQL', 'Redis', 'Python', 'GCP', 'OpenAI', 'Gemini'], image: '/images/QueenSoft.jpg', shape: 'queensoft', side: 'left' },
    { title: 'Assistant to Foundation Manager', company: 'CMF', location: 'Egypt', period: 'Aug 2024 – Mar 2026', description: 'Supported the foundation manager with reports, meetings, and event organization.', technologies: ['Microsoft Office', 'Reports', 'Event Organization'], image: '/images/CMF.jpg', shape: 'cmf', side: 'right' },
    { title: 'HR Team Leader (Volunteer)', company: 'Microsoft Student Partners (MSP)', location: 'Ain Shams University', period: 'Oct 2022 – Oct 2023', description: 'Led the HR team of a student tech community: coordinated members, organized internal events and activities, and kept the team engaged and aligned.', technologies: ['Leadership', 'Team Management', 'Event Organization'], image: '/images/MSP.jpg', shape: 'msp', side: 'left' },
    { title: 'Database & Data Entry', company: 'CMF', location: 'Egypt', period: 'Sept 2022 – Feb 2023', description: 'Designed and implemented database system using Microsoft Access.', technologies: ['Access', 'Database Design', 'SQL', 'Data Modeling'], image: '/images/CMF.jpg', shape: 'cmf', side: 'right' }
  ]

  const education = [{ title: 'Bachelor of Computer and Information Science', institution: 'Ain Shams University', location: 'Egypt', period: 'Sept 2021 – July 2025', description: 'GPA: 3.025 | Graduation Project: A+', image: '/images/CS.jpg' }]

  const certifications = [
    { title: 'Android Internship', issuer: 'Banque Misr', date: 'Aug 2024', image: '/images/BM.jpg', certificateImage: '/images/Certifcation/BM.jpg' },
    { title: 'Data Engineering Training', issuer: 'Potenia', date: 'Aug 2023', image: '/images/POTENTIA.jpg', certificateImage: '/images/Certifcation/Potinea.png' },
    { title: 'Flutter Training', issuer: 'Support', date: 'Aug 2023', image: '/images/Support.jpg', certificateImage: '/images/Certifcation/Fluttersupport.jpg' },
    { title: 'Software Engineering Training', issuer: 'ALX', date: 'Feb 2023', image: '/images/ALX.jpg' }
  ]

  const courses = [
    { title: 'Claude Code 101', issuer: 'Anthropic', date: 'May 2026', image: '/images/anthropic.png', certificateImage: '/images/Certifcation/Claude Code 101 .png', description: 'Learned the fundamentals of Claude Code CLI, including agentic coding, tool use, and AI-assisted development workflows.' },
    { title: 'Claude 101', issuer: 'Anthropic', date: 'Apr 2026', image: '/images/anthropic.png', certificateImage: '/images/Certifcation/claude 101.png', description: 'Introductory course covering the fundamentals of Claude, prompt engineering, and effective AI interaction.' },
    { title: 'Claude Code in Action', issuer: 'Anthropic', date: 'Apr 2026', image: '/images/anthropic.png', certificateImage: '/images/Certifcation/claude code in action.png', description: 'Practical course on leveraging Claude Code for real-world software development workflows.' },
    { title: 'AI Fluency: Framework & Foundations', issuer: 'Anthropic', date: '2025', image: '/images/anthropic.png', certificateImage: '/images/Certifcation/ai-fluency-framework.png', description: 'Mastered AI collaboration principles including delegation, clear communication, critical evaluation, and responsible use.' },
    { title: 'Introduction to Claude Cowork', issuer: 'Anthropic', date: '2025', image: '/images/anthropic.png', certificateImage: '/images/Certifcation/Claude coworker.png', description: 'Learned how to collaborate effectively with Claude as an AI coworker for enhanced productivity and teamwork.' },
    { title: 'Introduction to Sub-Agents', issuer: 'Anthropic', date: '2025', image: '/images/anthropic.png', certificateImage: '/images/Certifcation/Introducation to Sub-Agents.png', description: 'Learned how to build and orchestrate sub-agents for multi-step AI workflows and complex task automation.' },
    { title: 'Introduction to Agent Skills', issuer: 'Anthropic', date: '2025', image: '/images/anthropic.png', certificateImage: '/images/Certifcation/Introduction to agent skills.png', description: 'Learned how to define, configure, and use agent skills for building specialized AI agent capabilities.' },
    { title: 'AI Fluency: AI Capabilities & Limitations', issuer: 'Anthropic', date: '2025', image: '/images/anthropic.png', certificateImage: '/images/Certifcation/AI Capabilities and Limitations.png', description: 'Explored the capabilities and limitations of AI systems, understanding what AI can and cannot do for responsible and effective use.' },
    { title: 'Git & GitHub Bootcamp', issuer: 'Udemy', date: 'Sept 2025', image: '/images/Udemy.jpg', certificateImage: '/images/Certifcation/GitCourse.jpg' },
    { title: 'Nest.js Complete Guide', issuer: 'Udemy', date: 'July 2025', image: '/images/Udemy.jpg', certificateImage: '/images/Certifcation/nestjs-complete-guide.jpg' },
    { title: 'Freelancer Toolkit', issuer: 'E-Youth | ITIDA', date: 'Mar 2025', image: '/images/ITIDA.jpg' },
    { title: 'Flutter Course', issuer: 'Udemy', date: 'Sept 2023', image: '/images/Udemy.jpg' },
    { title: 'Python 3 Guide', issuer: 'Udemy', date: 'July 2023', image: '/images/Udemy.jpg', certificateImage: '/images/Certifcation/Python.jpg' }
  ]

/** Every role is its own scene (`children` follow the first one: the other current job), then the degree, then the certificates themselves. */
const Experience = ({ children }: { children?: ReactNode }) => {
  const [selectedCertificate, setSelectedCertificate] = useState<{ image: string; title: string } | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const openModal = useCallback((image: string, title: string) => {
    setSelectedCertificate({ image, title })
    setIsModalOpen(true)
  }, [])

  const closeModal = useCallback(() => {
    setIsModalOpen(false)
    setSelectedCertificate(null)
  }, [])

  return (
    <section id="experience" className="relative" aria-labelledby="experience-title">
      <h2 id="experience-title" className="sr-only">Experience and education</h2>

      {experiences.map((exp, i) => (
        <Fragment key={exp.title}>
        <Chapter shape={exp.shape} side={exp.side}>
          <p className="mb-4 text-base tabular-nums" style={{ color: 'var(--text-muted)' }}>{exp.period}</p>
          <h3 className="chapter-title">{exp.company}</h3>
          <div className="mt-6 flex items-center gap-4">
            <Image src={exp.image} alt="" width={88} height={44} className="h-11 w-auto max-w-24 rounded-lg object-contain" />
            <p>
              <span className="block text-lg font-semibold sm:text-xl" style={{ color: 'var(--text-primary)' }}>{exp.title}</span>
              <span className="block text-sm" style={{ color: 'var(--text-muted)' }}>{exp.location}</span>
            </p>
          </div>
          <p className="mt-6 text-base leading-relaxed sm:text-lg" style={{ color: 'var(--text-secondary)' }}>{exp.description}</p>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tools and skills">
            {exp.technologies.map((tech) => <li key={tech} className="tag">{tech}</li>)}
          </ul>
        </Chapter>
        {i === 0 && children}
        </Fragment>
      ))}

      {education.map((edu) => (
        <Chapter key={edu.title} shape="university" side="left">
          <p className="mb-4 text-base tabular-nums" style={{ color: 'var(--text-muted)' }}>{edu.period}</p>
          <h3 className="chapter-title">{edu.institution}</h3>
          <div className="mt-6 flex items-center gap-4">
            <Image src={edu.image} alt="" width={88} height={44} className="h-11 w-auto max-w-24 rounded-lg object-contain" />
            <p>
              <span className="block text-lg font-semibold sm:text-xl" style={{ color: 'var(--text-primary)' }}>{edu.title}</span>
              <span className="block text-sm" style={{ color: 'var(--text-muted)' }}>{edu.location}</span>
            </p>
          </div>
          <p className="mt-6 text-base sm:text-lg" style={{ color: 'var(--text-secondary)' }}>{edu.description}</p>
        </Chapter>
      ))}

      <Credentials certifications={certifications} courses={courses} onOpen={openModal} />

      {/* Certificate Modal */}
      <AnimatedModal isOpen={isModalOpen} onClose={closeModal} className="max-w-4xl">
        {selectedCertificate && (
          <div className="glass-panel rounded-2xl overflow-hidden">
            <div className="relative h-[70vh] p-4" style={{ background: 'var(--bg-tertiary)' }}>
              <Image src={selectedCertificate.image} alt={selectedCertificate.title} fill className="object-contain" />
            </div>
            <div className="p-4 text-center">
              <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{selectedCertificate.title}</h3>
            </div>
          </div>
        )}
      </AnimatedModal>
    </section>
  )
}

export default Experience
