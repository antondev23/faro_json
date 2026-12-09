import { Monitor, Moon, Sun } from 'lucide-react'
import { useT } from '../i18n'
import { useTheme, type Theme } from '../theme/useTheme'

const Lighthouse = () => (
  <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21 10 8h4l1 13M7 21h10M10 8l2-4 2 4M2 5l5 2M22 5l-5 2M2 10l5-1M22 10l-5-1" />
  </svg>
)
const ICONS = { system: Monitor, light: Sun, dark: Moon }
const THEMES: Theme[] = ['system', 'light', 'dark']
const LABEL = { system: 'themeSystem', light: 'themeLight', dark: 'themeDark' } as const

export function TopBar() {
  const { t, lang, setLang, languages } = useT()
  const [theme, setTheme] = useTheme()
  return (
    <header className="flex items-center justify-between gap-4 border-b border-line bg-surface px-4 py-2.5">
      <div className="flex items-center gap-2.5">
        <span className="text-accent"><Lighthouse /></span>
        <span className="text-lg font-semibold tracking-tight">{t('appName')}</span>
        <span className="hidden text-sm text-muted sm:inline">· {t('tagline')}</span>
      </div>
      <div className="flex items-center gap-3">
        <label className="sr-only" htmlFor="lang">{t('language')}</label>
        <select
          id="lang"
          value={lang}
          onChange={(e) => setLang(e.target.value)}
          className="rounded-md border border-line bg-surface-2 px-2 py-1.5 text-sm"
        >
          {languages.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
        </select>
        <div role="radiogroup" aria-label={t('theme')} className="flex rounded-md border border-line bg-surface-2 p-0.5">
          {THEMES.map((th) => (
            <button
              key={th}
              role="radio"
              aria-checked={theme === th}
              aria-label={t(LABEL[th])}
              title={t(LABEL[th])}
              onClick={() => setTheme(th)}
              className={`grid h-7 w-8 place-items-center rounded transition-colors ${theme === th ? 'bg-surface text-accent shadow-sm hover:brightness-95' : 'text-muted hover:bg-surface hover:text-fg'}`}
            >
              {(() => { const Icon = ICONS[th]; return <Icon size={16} aria-hidden /> })()}
            </button>
          ))}
        </div>
      </div>
    </header>
  )
}
