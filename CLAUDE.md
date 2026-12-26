# CLAUDE.md — Mayer Frieg Portfolio

## Project Overview

Personal portfolio website for **Mayer Frieg**, a Full-Stack Developer based in Cairo, Egypt. Built with Next.js 15 (App Router), React 19, Tailwind CSS v4, and Framer Motion.

- **Live URL:** https://mayer-portfolio.vercel.app
- **Deployment:** Vercel
- **Font:** Geist Sans (everything) + Geist Mono (small labels)
- **Direction:** A fixed stage. One cloud of dots (three.js) morphs into a new object for each full-screen chapter. Darkened slate and sand palette; dark default, white-and-slate light theme, monochrome preview at `?theme=black`.

---

## Tech Stack

| Category | Technology |
|----------|-----------|
| Framework | Next.js 15.5.9 (App Router, Turbopack) |
| UI | React 19, TypeScript 5 |
| Styling | Tailwind CSS v4, CSS-variable design tokens (`@theme` + `:root`/`[data-theme]`) |
| Animations | GSAP 3 + ScrollTrigger (scroll-linked / scrubbed / pinned) · Framer Motion (entrances, hover, modals) |
| Smooth scroll | Lenis driven by `gsap.ticker` + `ScrollTrigger.update` (`SmoothScrollProvider`, auto-disabled under reduced-motion) |
| 3D | three.js (`components/stage`), one draw call, lazy-loaded after first paint |
| Icons | lucide-react, @phosphor-icons/react |
| Utilities | clsx, tailwind-merge |

---

## Commands

```bash
npm run dev       # Start dev server with Turbopack
npm run build     # Production build
npm run start     # Start production server
npm run lint      # Run ESLint
```

---

## Architecture

### Directory Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout: Geist + Space Grotesk fonts, SEO metadata, theme FOUC script, skip link
│   ├── page.tsx            # Main page composing all sections
│   └── globals.css         # Theme tokens (@theme + :root/[data-theme]), utilities, editorial type scale
├── components/
│   ├── Header.tsx          # Fixed nav, scroll detection, active-section tracking, focus-trapped mobile menu
│   ├── Hero.tsx            # Signature scene: headline, CTAs, proof
│   ├── About.tsx           # Laptop scene: bio + stats
│   ├── Skills.tsx          # Three scenes: browser, servers, database
│   ├── Experience.tsx      # One scene per role + degree, then Credentials
│   ├── Freelance.tsx       # SafetyZone case study (4 deliverables) + AnimatedModal carousel
│   ├── Projects.tsx        # Real products scrolling live inside frames
│   ├── Contact.tsx         # Email/CV CTAs, info row, social links, confetti
│   ├── Footer.tsx          # Quick nav + social echo, Lenis back-to-top
│   ├── ThemeProvider.tsx   # Dark/light theme context + localStorage (renders immediately; FOUC handled in layout)
│   ├── PageLoader.tsx      # First-paint loader (gates content until rAF)
│   ├── CommandPalette.tsx  # ⌘K palette (combobox/listbox semantics, focus-trapped)
│   ├── ProjectDetailModal.tsx # Carousel modal + keyboard nav
│   ├── ScrollProgress.tsx  # Top scroll-progress bar (token-driven)
│   ├── BackToTop.tsx       # Shown on the way up; ring = position; uses useTravel
│   ├── TextReveal.tsx      # Slide-up + fade (view-toggle)
│   ├── Credentials.tsx     # Rosette scene + certificate wall
│   ├── Testimonials.tsx
│   ├── stage/              # The dot stage: Stage, scene, shapes, Chapter
│   ├── scroll/             # GSAP scroll/pointer pieces
│   │   ├── SectionHeading.tsx   # "0N — eyebrow" + SplitText char/word mask reveal + scrubbed rule
│   │   ├── VelocityMarquee.tsx  # Text strip; speed/direction/skew follow scroll velocity
│   │   └── CustomCursor.tsx     # Dot + trailing ring; grows on links, labels on [data-cursor]
│   └── motion/             # Framer Motion primitives (entrances, hover, modals)
│       ├── MotionSection.tsx
│       └── StaggerGrid.tsx, TiltCard.tsx, MagneticButton.tsx, AnimatedModal.tsx
├── providers/
│   └── SmoothScrollProvider.tsx  # Lenis + useLenis hook (skipped under reduced-motion)
├── hooks/
│   ├── useMounted.ts
│   └── useFocusTrap.ts     # Focus trap + restore for modals/menus
└── lib/
    ├── utils.ts            # cn() (clsx + tailwind-merge)
    ├── animations.ts       # Shared Framer Motion variants + EASE_EDITORIAL
    └── confetti.ts         # confettiBurst()
```

### The Stage (`components/stage/`)

- `Stage.tsx`: fixed canvas + playhead. Reads every visible `[data-shape]` element in page order as a chapter (`data-side`, `data-dim`). Scroll sets the target, a damped playhead moves the dots.
- `scene.ts`: renderer and shaders. All shapes share one dot count, so a morph only changes uniforms. Shapes are built and uploaded in idle time (`warm`).
- `shapes.ts`: procedural models (`SHAPES`). Add a shape = add its name + a `case` returning parts.
- `Chapter.tsx`: full-screen scene layout (CSS sticky, copy on one half, object on the other; stacked on phones).
- `signature` (hero, contact): "Mayer Frieg" in Mrs Saint Delafield (`fonts.ts`), sampled from a canvas. The vertex shader treats it as sand: blows in, ripples, a gust every 8 s. No photo of Mayer on the page itself, by request; only the link preview (`app/opengraph-image.jpg`) and the tab icon use one.
- Without WebGL: `html[data-stage="off"]` shows the name as plain type. Reduced motion: shapes snap, no drift.

### Page Section Order (top to bottom)

1. **Header**: floating nav, hides on scroll down.
2. **Hero** sand signature · **About** laptop and coffee · **Skills** browser, servers, database.
3. **Experience**: `queensoft` (its logo mark as coloured sand), then **Freelance** (SafetyZone, also a current job, passed to Experience as children): `flame` logo scene and one row per product, each held while scroll moves its screenshots sideways (swipeable on phones and under reduced motion). Then `cmf`, `msp`, `cmf` again, `university` (real logos as sand) and **Credentials**: rosette scene + wall of certificates (click opens).
   Logo shapes read `public/images/logos/*.png` (paths in `LOGOS`) and keep their own colours; same colours in both themes, with larger grains on the light page so white gaps do not wash them out; only near-black parts (dark theme) and white parts (light theme) switch to the page ink (`uNight`). Add one = PNG with transparent paper + a line in `LOGOS` (`shapes.ts`). Detailed emblems use `life: 5` (even grid, no movement).
4. **Projects**: one held scene per product (`data-live`); page scroll plays the real product inside a browser (`page`: long page slices), desktop window or phone (`desktop`/`phone`: screen by screen). The copy alternates left and right. Pictures in `public/images/live/*.webp`. MayerHub screens use sample data only. Projects without screens (Mini-Instapay, E-Commerce) show their logo at the end. SafetyZone products live in Freelance only.
5. **Contact**: `globe` (land mask `public/images/stage/land.png`, routes from Cairo) beside a one-sentence form that writes an email, then plain large links beside the signature. **Footer**.

### Dynamic Imports

`Experience`, `Projects`, `Freelance` are loaded via `next/dynamic` with skeleton placeholders. `ScrollProgress` and `BackToTop` are SSR-disabled.

---

## Design System

### Visual Direction: Slate and Sand

Palette: Slate `#222831` · Steel `#393E46` · Stone `#948979` · Sand `#DFD0B8`. The page background sits several steps darker (`#0f1216`); Slate and Steel are raised surfaces. All values are tokens in `globals.css`.
**Fill rule:** any element whose inline style uses `--accent-gradient` automatically gets `--accent-ink` text.
**Rule:** use `var(--*)` tokens, never hardcoded hex. Every sand shape has its own colours, the same in both themes: `tint` per part in `shapes.ts` (`DUNE` for the signature and field, `EARTH` for the globe). Use mid-tones that read on both pages; near-black and near-white fall back to `--text-primary`.
**Images:** logos, certificates and screenshots keep their original colours; never apply grayscale, tint or blend filters.
**Performance rules:** no full-page overlays (grain), no `backdrop-filter` over the stage, every ScrollTrigger uses `scrub: true` because Lenis is the only smoothing layer.

### Typography

- Scene titles: `.chapter-title` (weight 600, letter-spacing -0.045em, `clamp(2.5rem, 5vw, 5rem)`).
- Hero: `var(--type-display)` = `clamp(2.75rem, 9vw, 8rem)` via `.text-clamp-hero`.
- Section titles: `var(--type-section)` = `clamp(2rem, 5vw, 4rem)` via `.text-clamp-section`.
- Eyebrow labels: `.eyebrow` (Geist Mono, uppercase, tracked 0.18em).
- Body / UI: Geist Sans. Labels / `>`-prefix: Geist Mono.

### Animations

- **Two engines, split by job:**
  - **GSAP** owns everything tied to scroll or pointer: scrubbed timelines, pins, scroll events, SplitText, ScrambleText, cursor, parallax. Import from `@/lib/gsap` (registers ScrollTrigger, SplitText, ScrambleTextPlugin, useGSAP once; exports `gsap`, `ScrollTrigger`, `SplitText`, `useGSAP`, `MQ`). Always `useGSAP(..., { scope })` + `gsap.matchMedia()` with `MQ.motion` / `MQ.desktopMotion` / `MQ.mobileMotion` / `MQ.pointerMotion` so reduced-motion and cleanup are automatic.
  - **Framer Motion** owns hover/tap micro-interactions (`TiltCard`, `MagneticButton`), header mobile menu, and modals (`AnimatedModal`).
  - Never let both engines animate the same element's transform — GSAP targets a wrapper (`data-*` hook) around Framer elements.
- **Pins:** none in GSAP. Chapters, Projects and the Freelance rows use CSS `sticky`.
- **Tailwind + GSAP media:** horizontal/pinned layouts use the literal `lg:motion-safe:` variant (must be literal — Tailwind can't see classes built from template strings).
- **Gradient text + SplitText:** split gradient words by *word* with `wordsClass: 'text-gradient'` — per-char transforms break `background-clip: text`.
- **Refresh:** `SmoothScrollProvider` calls `ScrollTrigger.refresh()` (debounced) whenever page height changes (lazy sections, images, filters). Filtered lists re-create their triggers via `useGSAP({ dependencies, revertOnUpdate: true })`.
- **Shared variants** in `lib/animations.ts` (`fadeInUp`, `staggerContainer`, `staggerItem`, `modal*`); `EASE_EDITORIAL = cubic-bezier(0.16,1,0.3,1)`.
- **Far jumps:** `useTravel()` (`SmoothScrollProvider`) for header, footer and back to top: fade, land near the target, glide in. Never scroll across the whole page.
- **Smooth scroll:** Lenis via `SmoothScrollProvider`, ticked by `gsap.ticker` (skipped entirely under reduced-motion).
- **Accessibility:** all GSAP effects live inside `MQ.motion`-gated matchMedia blocks, so reduced-motion gets static, fully visible content (no pins, no grain animation). The custom cursor is decorative; the native cursor stays.

### Responsive

- Touch targets: 44–48px minimum (`.touch-target`)
- Mobile: Skills falls back to a wrap grid (no pinned scroll); hamburger nav with focus trap; touch feedback (scale on active)
- Safe area support for notched devices
- `prefers-reduced-motion` disables all motion (scroll-linked primitives bail out; Skills pin → grid; Lenis skipped)

---

## Portfolio Data Objects

### About Stats

| Icon | Value | Label |
|------|-------|-------|
| Code | 2+ | Years Experience |
| Users | 20+ | Projects Built (distinct projects on GitHub plus client work; no forks or course exercises) |
| Briefcase | 5 | Live Products (4 SafetyZone + Grace) |

### Skills Categories

**Frontend:** React, HTML5, CSS3, JavaScript, TypeScript, Next.js, Tailwind CSS, Redux

**Backend:** Node.js, Python, C++, Express.js, Firebase, Nest.js, REST APIs, GraphQL, Java

**Database & Cloud:** SQL, Power BI, Data Engineering, PostgreSQL, MongoDB, Cloud Services, Redis

### Work Experience

| Title | Company | Period | Technologies |
|-------|---------|--------|-------------|
| Software Engineer | QueenSoft | July 2025 – Present | Next.js, Nest.js, PostgreSQL, TypeScript, React, Node.js |
| Assistant to Foundation Manager | CMF | Aug 2024 – Mar 2026 | Microsoft Office, Reports, Event Organization |
| Microsoft Student Partner | Microsoft Tech Club | Oct 2022 – Oct 2023 | Azure, Power Platform, Power BI, GitHub, Leadership |
| Database Administrator | CMF | Sept 2022 – Feb 2023 | Access, Database Design, SQL, Data Modeling |

### Education

- **Bachelor of Computer and Information Science** — Ain Shams University, Egypt (Sept 2021 – July 2025), GPA: 3.005, Graduation Project: A+

### Certifications

| Title | Issuer | Date | Certificate Image |
|-------|--------|------|-------------------|
| Android Internship | Banque Misr | Aug 2024 | `/images/Certifcation/BM.jpg` |
| Data Engineering Training | Potenia | Aug 2023 | `/images/Certifcation/Potenia.png` |
| Flutter Training | Support | Aug 2023 | `/images/Certifcation/Fluttersupport.jpg` |
| Software Engineering Training | ALX | Feb 2023 | — |

### Courses

| Title | Issuer | Date | Certificate Image |
|-------|--------|------|-------------------|
| Claude Code 101 | Anthropic | May 2025 | `/images/Certifcation/Claude Code 101 .png` |
| Claude 101 | Anthropic | Apr 2025 | `/images/Certifcation/claude 101.png` |
| Claude Code in Action | Anthropic | Apr 2025 | `/images/Certifcation/claude code in action.png` |
| AI Fluency: Framework & Foundations | Anthropic | 2025 | `/images/Certifcation/AI Fluency Framework & Foundations course.png` |
| Introduction to Claude Cowork | Anthropic | 2025 | `/images/Certifcation/Claude coworker.png` |
| Introduction to Sub-Agents | Anthropic | 2025 | `/images/Certifcation/Introducation to Sub-Agents.png` |
| Introduction to Agent Skills | Anthropic | 2025 | `/images/Certifcation/Introduction to agent skills.png` |
| AI Fluency: AI Capabilities & Limitations | Anthropic | 2025 | `/images/Certifcation/AI Capabilities and Limitations.png` |
| Git & GitHub Bootcamp | Udemy | Aug 2025 | `/images/Certifcation/GitCourse.jpg` |
| Nest.js Complete Guide | Udemy | Jun 2025 | `/images/Certifcation/The Complete Developer's Guide in Nest.jpg` |
| Freelancer Toolkit | E-Youth \| ITIDA | Mar 2025 | — |
| Flutter Course | Udemy | Sept 2023 | — |
| Python 3 Guide | Udemy | July 2023 | `/images/Certifcation/Python.jpg` |

### Freelance Projects

| Title | Client | Duration | Technologies | Live URL |
|-------|--------|----------|-------------|----------|
| SafetyZone Consumer Website | SafetyZone | 2 months | Next.js, React, TypeScript, Tailwind CSS, Firebase | https://safetyzoone.com/ |
| SafetyZone Provider Website | SafetyZone | — | Next.js, React, Tailwind CSS | https://provider.safetyzoone.com/ |
| SafetyZone Consumer App | SafetyZone | 3 months | Flutter, Firebase, Dart, REST APIs | — |
| SafetyZone Provider App | SafetyZone | 4 months | Flutter, Firebase, Dart, Socket.io | — |

### Featured Projects

| # | Title | Category | Technologies | GitHub |
|---|-------|----------|-------------|--------|
| 1 | AutoInsight | Full-Stack | React, Vite, Python, ML | github.com/MayerS22/AutoInsight |
| 2 | SafetyZone Consumer App | Mobile | Flutter, Firebase, Dart, REST APIs | — |
| 3 | Speedo Transfer | Mobile | Kotlin, Jetpack Compose, MVVM, Firebase | github.com/MayerS22/speedoo |
| 5 | E-Commerce | Mobile | Flutter, Firebase, Dart | github.com/MayerS22/E-commerce-Mobile-App |
| 6 | SafetyZone Provider App | Mobile | Flutter, Firebase, Dart, Socket.io | — |
| 7 | SafetyZone Consumer Website | Frontend | Next.js, React, TypeScript, Tailwind CSS | — (live: safetyzoone.com) |
| 8 | Grace App | Full-Stack | React, Node.js, Redis, TypeScript, PostgreSQL | — (live: joingrace.ai) |
| 9 | Taskify | Full-Stack | React, Node.js, JavaScript, REST APIs | — |

### Social Links

- GitHub: https://github.com/MayerS22
- LinkedIn: https://www.linkedin.com/in/mayer-frieg-7a0368226/
- Email: mayerfrieg@outlook.com
- Phone: +20 188 244 283
- CV: `/images/Cv/Mayer Soliman CV.pdf`

---

## Image Assets

```
public/images/
├── ALX.jpg, AutoInsight.png, BM.jpg, CMF.jpg, CS.jpg
├── ITIDA.jpg, MSP.jpg, POTENTIA.jpg, QueenSoft.jpg
├── Speedo.png, Support.jpg, Taskify.png, Udemy.jpg
├── anthropic.png, ecommerce-app.jpg
├── Mayer Soliman.png, Mayer.jpg, Me.jpeg
├── Certifcation/          # Certificate images (BM.jpg, Potenia.png, etc.)
├── Checko/                # checko-1.jpeg, checko-2.jpeg
├── Cv/                    # Mayer Soliman CV.pdf
├── SaftyZoneprovider/     # HomePage.png, BasicInfo.png, chats.png, Offers.png, PendingScreen.png, SaftyZone.png
├── safetyZoneConsumer/    # 0.png through 5.png
├── safetyZoneWebsite/     # 1.png through 5.png
└── speedo/                # Speedo app screenshots
```

---

## Key Conventions

- All section components are `'use client'` (no server components for sections)
- Static data (projects, experiences, skills) is module-scope or wrapped in `useMemo`; Experience's data arrays live at module scope
- Modal handlers use `useCallback` to avoid re-renders
- `AnimatedModal` (`components/motion/`) is the shared modal base: Escape-to-close, body scroll lock, `prefers-reduced-motion` variants, optional close button. `ProjectDetailModal` and the Freelance carousel build on it (Freelance adds ArrowLeft/ArrowRight image nav)
- `useFocusTrap` (`hooks/`) traps + restores focus in the Header mobile menu and CommandPalette
- All project data arrays use `#` as placeholder for unavailable URLs; dead `#` links are hidden in the UI
- Section IDs match nav items (order): `home`, `about`, `skills`, `experience`, `freelance`, `projects`, `contact`
- Color usage: prefer `var(--*)` tokens / token classes over hardcoded hex; tinted accents use `color-mix(... var(--accent-primary) ...)` so they adapt to theme
- Keyboard: nav is `<a href>` with a modifier-click guard (new-tab works); active item carries `aria-current`
