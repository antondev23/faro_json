import { useEffect, useState } from 'react'

export type Theme = 'system' | 'light' | 'dark'

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    const s = localStorage.getItem('faro-theme')
    return s === 'light' || s === 'dark' ? s : 'system'
  })
  useEffect(() => {
    const el = document.documentElement
    if (theme === 'system') {
      delete el.dataset.theme
      localStorage.removeItem('faro-theme')
    } else {
      el.dataset.theme = theme
      localStorage.setItem('faro-theme', theme)
    }
  }, [theme])
  return [theme, setTheme] as const
}
