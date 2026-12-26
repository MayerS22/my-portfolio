'use client'

import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { loadStageFonts } from './fonts'
import type { Beat, Side } from './scene'
import { LOGOS, type Logos, type ShapeName } from './shapes'

type Mark = Beat & { top: number; height: number }

/** Reads the chapters straight from the DOM: any visible element with `data-shape` is one. */
function readMarks(): Mark[] {
  return [...document.querySelectorAll<HTMLElement>('[data-shape]')].filter((el) => el.offsetHeight > 0).map((el) => {
    const r = el.getBoundingClientRect()
    return {
      shape: el.dataset.shape as ShapeName,
      side: (el.dataset.side as Side) ?? 'center',
      dim: Number(el.dataset.dim ?? 1),
      top: r.top + window.scrollY,
      height: r.height,
    }
  }).sort((a, b) => a.top - b.top)
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))

/** Pixels of a company logo, for the objects that keep their own colours. */
async function loadLogo(name: string) {
  const image = new Image()
  image.src = `/images/${name}.png`
  await image.decode()
  const c = document.createElement('canvas')
  c.width = image.naturalWidth
  c.height = image.naturalHeight
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(image, 0, 0)
  return ctx.getImageData(0, 0, c.width, c.height)
}

async function loadLogos() {
  const names = Object.keys(LOGOS) as ShapeName[]
  const pixels = await Promise.all(names.map((name) => loadLogo(LOGOS[name]!.file).catch(() => null)))
  return Object.fromEntries(names.map((name, i) => [name, pixels[i]])) as Logos
}

/**
 * The fixed stage behind the page: one cloud of dots that becomes a new object for each chapter.
 * The scroll picks the chapter; a damped playhead does the moving, so a hard flick of the wheel
 * still plays as one calm motion. Reduced motion gets the objects without drift or flight.
 * Without WebGL the hero shows the name as plain type.
 */
export default function Stage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current!
    const root = document.documentElement
    let cancelled = false
    let teardown = () => {}

    const start = async () => {
      const fail = () => { root.dataset.stage = 'off' }
      const [{ DotStage }, { Vector2 }, logos] = await Promise.all([import('./scene'), import('three'), loadLogos(), document.fonts.ready, loadStageFonts()])
      if (cancelled) return
      const small = window.matchMedia('(max-width: 1023px), (pointer: coarse)').matches
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      let stage: InstanceType<typeof DotStage>
      try {
        stage = new DotStage(canvas, small ? 18000 : 46000, logos)
      } catch {
        return fail()
      }

      let marks: Mark[] = []
      let playhead = -1
      let local = 0
      let time = 0
      let dirty = true
      const pointer = new Vector2(9, 9)
      const pointerTo = new Vector2(9, 9)
      const intro = { v: still ? 1 : 0 }

      const measure = () => {
        marks = readMarks()
        stage.setBeats(marks)
        dirty = true
      }
      const target = () => {
        const y = window.scrollY
        const vh = window.innerHeight
        let p = 0
        for (let i = 1; i < marks.length; i++) p += clamp01((y - (marks[i].top - vh * 0.8)) / (vh * 0.7))
        return p
      }
      const frame = (_t: number, delta: number) => {
        if (document.hidden || !marks.length) return
        const dt = Math.min(delta, 50) / 1000
        const goal = target()
        if (playhead < 0) playhead = goal
        const before = playhead
        playhead = still ? Math.round(goal) : playhead + (goal - playhead) * (1 - Math.exp(-dt * 4.2))
        if (Math.abs(goal - playhead) < 0.0004) playhead = goal
        const m = marks[Math.round(playhead)]
        const inside = m ? clamp01((window.scrollY - m.top + window.innerHeight * 0.5) / m.height) : 0
        local = still ? 0.5 : local + (inside - local) * (1 - Math.exp(-dt * 4))
        if (still && playhead === before && !dirty) return
        dirty = false
        time += still ? 0 : dt
        pointer.lerp(pointerTo, 1 - Math.exp(-dt * 9))
        stage.render(playhead, local, time, intro.v, pointer)
      }

      const onPointer = (e: PointerEvent) => {
        pointerTo.set((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2)
        if (pointer.x > 5) pointer.copy(pointerTo)
      }
      let width = window.innerWidth
      const onResize = () => {
        // On touch screens a height-only change is just the URL bar.
        if (small && window.innerWidth === width) return
        width = window.innerWidth
        stage.resize()
        dirty = true
      }
      // After a jump across the page: be there at once, and let the signature blow in again at the top.
      const onJump = (e: Event) => {
        playhead = -1
        if ((e as CustomEvent<string>).detail === 'top' && !still) time = 0.001
      }
      const onLost = (e: Event) => { e.preventDefault(); teardown(); fail() }
      const themeWatch = new MutationObserver(() => { stage.setTheme(); dirty = true })

      themeWatch.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
      ScrollTrigger.addEventListener('refresh', measure)
      window.addEventListener('resize', onResize)
      window.addEventListener('stage:jump', onJump)
      canvas.addEventListener('webglcontextlost', onLost)
      if (!still && window.matchMedia('(hover: hover) and (pointer: fine)').matches) window.addEventListener('pointermove', onPointer, { passive: true })
      measure()
      gsap.ticker.add(frame)
      const reveal = gsap.to(intro, { v: 1, duration: still ? 0 : 0.9, ease: 'power2.out' })
      root.dataset.stage = 'on'

      // Build the remaining objects in page order, one per idle slot.
      let queue = 0
      let idle = 0
      const next = () => {
        const mark = marks[queue++]
        if (!mark) return
        stage.warm(mark.shape)
        // Warming draws an empty frame over the canvas; a still stage has to be painted again.
        dirty = true
        idle = window.setTimeout(next, 60)
      }
      idle = window.setTimeout(next, 400)

      teardown = () => {
        teardown = () => {}
        window.clearTimeout(idle)
        reveal.kill()
        gsap.ticker.remove(frame)
        themeWatch.disconnect()
        ScrollTrigger.removeEventListener('refresh', measure)
        window.removeEventListener('resize', onResize)
        window.removeEventListener('stage:jump', onJump)
        window.removeEventListener('pointermove', onPointer)
        canvas.removeEventListener('webglcontextlost', onLost)
        stage.dispose()
      }
    }

    // Wait for the first paint, so the headline is never held up.
    const timer = window.setTimeout(start, 60)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
      teardown()
    }
  }, [])

  return <canvas ref={canvasRef} className="stage" aria-hidden />
}
