import { useT } from '../i18n'
import type { Row } from '../types'

let nextId = 1
export const newRow = (): Row => ({ id: nextId++, key: '', value: '', enabled: true })

const input = 'w-full min-w-0 bg-transparent px-2 py-1.5 font-mono text-sm placeholder:text-muted/60 focus:outline-none'

export function KeyValueEditor({ rows, onChange }: { rows: Row[]; onChange: (r: Row[]) => void }) {
  const { t } = useT()
  const set = (id: number, patch: Partial<Row>) => {
    const next = rows.map((r) => (r.id === id ? { ...r, ...patch } : r))
    const last = next[next.length - 1]
    // Mantiene siempre una fila vacía al final para seguir escribiendo.
    onChange(last.key || last.value ? [...next, newRow()] : next)
  }
  return (
    <div className="overflow-hidden rounded-lg border border-line">
      {rows.map((r, i) => (
        <div key={r.id} className={`flex items-center gap-1 px-2 ${i ? 'border-t border-line' : ''} ${r.enabled ? '' : 'opacity-50'}`}>
          <input
            type="checkbox"
            checked={r.enabled}
            aria-label={t('enableRow')}
            onChange={(e) => set(r.id, { enabled: e.target.checked })}
            className="size-4 accent-[var(--accent)]"
          />
          <input aria-label={t('key')} placeholder={t('key')} value={r.key} onChange={(e) => set(r.id, { key: e.target.value })} className={input} />
          <input aria-label={t('value')} placeholder={t('value')} value={r.value} onChange={(e) => set(r.id, { value: e.target.value })} className={`${input} border-l border-line`} />
          <button
            aria-label={t('removeRow')}
            title={t('removeRow')}
            disabled={rows.length === 1}
            onClick={() => onChange(rows.filter((x) => x.id !== r.id))}
            className="grid size-7 shrink-0 place-items-center rounded text-muted hover:bg-err/10 hover:text-err disabled:invisible"
          >×</button>
        </div>
      ))}
    </div>
  )
}
