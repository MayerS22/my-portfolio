'use client'

import dynamic from 'next/dynamic'
import Header from '@/components/Header'
import Hero from '@/components/Hero'
import About from '@/components/About'
import Skills from '@/components/Skills'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'
import ThemeProvider from '@/components/ThemeProvider'
import CustomCursor from '@/components/scroll/CustomCursor'
import SmoothScrollProvider from '@/providers/SmoothScrollProvider'

const Stage = dynamic(() => import('@/components/stage/Stage'), { ssr: false, loading: () => null })
const ScrollProgress = dynamic(() => import('@/components/ScrollProgress'), { ssr: false, loading: () => null })
const BackToTop = dynamic(() => import('@/components/BackToTop'), { ssr: false, loading: () => null })
const Experience = dynamic(() => import('@/components/Experience'), { loading: () => <div className="min-h-screen" /> })
const Projects = dynamic(() => import('@/components/Projects'), { loading: () => <div className="min-h-screen" /> })
const Freelance = dynamic(() => import('@/components/Freelance'), { loading: () => <div className="min-h-screen" /> })
const CommandPalette = dynamic(() => import('@/components/CommandPalette'), { ssr: false, loading: () => null })

export default function Home() {
  return (
    <ThemeProvider>
      <SmoothScrollProvider>
          <main id="main" className="min-h-screen relative">
            <Stage />
            <CommandPalette />
            <CustomCursor />
            <ScrollProgress />
            <Header />
            <Hero />
            <About />
            <Skills />
            <Experience>
              <Freelance />
            </Experience>
            <Projects />
            <Contact />
            <Footer />
            <BackToTop />
          </main>
      </SmoothScrollProvider>
    </ThemeProvider>
  )
}
