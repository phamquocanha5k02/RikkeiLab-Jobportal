import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { useReducedMotion } from 'framer-motion'

const storageKey = 'job_portal_workspace_theme'

export function useTheme() {
  const reduceMotion = useReducedMotion()
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem(storageKey)
    if (saved === 'dark' || saved === 'light') return saved
    return 'light'
  })

  useEffect(() => {
    document.documentElement.dataset.workspaceTheme = theme
    return () => { delete document.documentElement.dataset.workspaceTheme }
  }, [theme])

  function toggleTheme(event) {
    const root = document.documentElement
    if (root.hasAttribute('data-theme-transition')) return
    const next = theme === 'dark' ? 'light' : 'dark'
    const switchTheme = () => {
      root.dataset.workspaceTheme = next
      localStorage.setItem(storageKey, next)
      flushSync(() => setTheme(next))
    }
    if (reduceMotion) {
      switchTheme()
      return
    }
    switchTheme()
  }

  return { theme, toggleTheme }
}
