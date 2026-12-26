'use client'

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react'

/** `black` is the monochrome palette, opened with ?theme=black for comparison. */
type Theme = 'dark' | 'light' | 'black'

interface ThemeContextType {
  theme: Theme
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'dark',
  toggleTheme: () => {},
})

export const useTheme = () => useContext(ThemeContext)

export default function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // The inline FOUC script in layout.tsx has already set data-theme before paint.
    // Read that resolved value so React state matches the DOM, then mark mounted.
    const stored = localStorage.getItem('theme-choice') as Theme | null
    // Dark is the design; light is an explicit choice.
    const preview = new URLSearchParams(location.search).get('theme') === 'black'
    const resolved: Theme = preview ? 'black' : stored ?? 'dark'
    setTheme(resolved)
    document.documentElement.setAttribute('data-theme', resolved)
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme, mounted])

  const toggleTheme = useCallback(() => {
    const next = theme === 'light' ? 'dark' : 'light'
    localStorage.setItem('theme-choice', next)
    setTheme(next)
  }, [theme])

  // Always render children — the PageLoader now paints on first render instead of
  // a blank body pre-hydration. (Previous `return null` defeated the loader.)
  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}
