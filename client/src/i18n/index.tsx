import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import es, { type Messages } from './es'

// Añadir idiomas aquí: { es: {name:'Español', messages: es}, en: {name:'English', messages: en} }
const LANGS: Record<string, { name: string; messages: Messages }> = {
  es: { name: 'Español', messages: es },
}
const DEFAULT = 'es'

type T = (key: keyof Messages, vars?: Record<string, string | number>) => string
type Ctx = { lang: string; setLang: (l: string) => void; t: T; languages: { code: string; name: string }[] }
const I18nContext = createContext<Ctx | null>(null)

function initialLang() {
  const stored = localStorage.getItem('faro-lang')
  if (stored && stored in LANGS) return stored
  const nav = navigator.language.slice(0, 2)
  return nav in LANGS ? nav : DEFAULT
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState(initialLang)
  useEffect(() => {
    document.documentElement.lang = lang
    localStorage.setItem('faro-lang', lang)
  }, [lang])
  const t = useCallback<T>(
    (key, vars) =>
      LANGS[lang].messages[key].replace(/\{(\w+)\}/g, (_, k: string) => String(vars?.[k] ?? '')),
    [lang],
  )
  const value = useMemo(
    () => ({ lang, setLang, t, languages: Object.entries(LANGS).map(([code, l]) => ({ code, name: l.name })) }),
    [lang, t],
  )
  return <I18nContext value={value}>{children}</I18nContext>
}

export function useT() {
  const ctx = use(I18nContext)
  if (!ctx) throw new Error('useT fuera de I18nProvider')
  return ctx
}
