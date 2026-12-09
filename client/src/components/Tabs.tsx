import type { ReactNode } from 'react'

export type TabDef<K extends string> = { id: K; label: string; badge?: ReactNode }

export function Tabs<K extends string>({ tabs, active, onChange, label }: { tabs: TabDef<K>[]; active: K; onChange: (k: K) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="flex gap-1 border-b border-line">
      {tabs.map((tb) => (
        <button
          key={tb.id}
          role="tab"
          aria-selected={active === tb.id}
          onClick={() => onChange(tb.id)}
          className={`-mb-px flex items-center gap-1.5 rounded-t-md border-b-2 px-3 py-2 text-sm ${active === tb.id ? 'border-accent font-medium text-fg hover:bg-surface-2' : 'border-transparent text-muted hover:border-line hover:bg-surface-2 hover:text-fg'}`}
        >
          {tb.label}
          {tb.badge ? <span className="rounded-full bg-accent-soft px-1.5 text-xs text-accent">{tb.badge}</span> : null}
        </button>
      ))}
    </div>
  )
}
