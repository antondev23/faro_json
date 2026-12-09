import { useState } from 'react'
import { useT } from '../i18n'
import type { ExecuteResponse } from '../types'
import { JsonView } from './JsonView'
import { Tabs } from './Tabs'

export type ResponseState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'done'; res: ExecuteResponse }

type Tab = 'body' | 'headers' | 'raw'

function parseJson(s: string): unknown | undefined {
  try { return JSON.parse(s) } catch { return undefined }
}

export function ResponseViewer({ state }: { state: ResponseState }) {
  const { t } = useT()
  const [tab, setTab] = useState<Tab>('body')
  const [copied, setCopied] = useState(false)

  if (state.kind === 'idle') {
    return (
      <Center>
        <svg viewBox="0 0 24 24" width="40" height="40" className="mb-3 text-accent" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 21 10 8h4l1 13M7 21h10M10 8l2-4 2 4M2 5l5 2M22 5l-5 2" /></svg>
        <p className="font-medium">{t('emptyTitle')}</p>
        <p className="mt-1 max-w-sm text-sm text-muted">{t('emptyText')}</p>
      </Center>
    )
  }
  if (state.kind === 'loading') {
    return (
      <Center>
        <div className="mb-3 size-8 animate-spin rounded-full border-2 border-line border-t-accent" />
        <p className="text-sm text-muted" role="status">{t('loadingText')}</p>
      </Center>
    )
  }
  if (state.kind === 'error') {
    return <p role="alert" className="m-4 rounded-lg border border-err/40 bg-err/10 p-4 text-sm text-err">{state.message}</p>
  }

  const { res } = state
  const json = parseJson(res.body)
  const pretty = json !== undefined ? JSON.stringify(json, null, 2) : res.body
  const tone = res.status < 300 ? 'text-ok' : res.status < 400 ? 'text-warn' : 'text-err'
  const copy = async () => {
    await navigator.clipboard.writeText(tab === 'headers' ? JSON.stringify(res.headers, null, 2) : tab === 'raw' ? res.body : pretty)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  const headers = Object.entries(res.headers)

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 px-4 py-2 text-sm">
        <Meta label={t('status')}><span className={`font-semibold ${tone}`}>{res.status} {res.statusText}</span></Meta>
        <Meta label={t('time')}>{t('ms', { n: res.durationMs })}</Meta>
        <Meta label={t('size')}>{fmtSize(res.size, t)}</Meta>
      </div>
      <div className="flex items-end justify-between pr-3">
        <Tabs
          label={t('response')}
          active={tab}
          onChange={setTab}
          tabs={[
            { id: 'body', label: t('body') },
            { id: 'headers', label: t('headers'), badge: headers.length },
            { id: 'raw', label: t('raw') },
          ]}
        />
        <button onClick={copy} className="mb-1 rounded px-2 py-1 text-xs text-accent hover:bg-accent-soft" aria-live="polite">{copied ? t('copied') : t('copy')}</button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        {tab === 'body' && (
          <>
            {json === undefined && <p className="px-4 pt-3 text-xs text-warn">{t('notJson')}</p>}
            {json === undefined ? <pre className="p-4 font-mono text-sm whitespace-pre-wrap break-words">{pretty}</pre> : <JsonView text={pretty} />}
          </>
        )}
        {tab === 'headers' && (
          headers.length === 0 ? <p className="p-4 text-sm text-muted">{t('noHeaders')}</p> : (
            <table className="w-full text-left font-mono text-sm">
              <tbody>
                {headers.map(([k, v]) => (
                  <tr key={k} className="border-b border-line align-top">
                    <th scope="row" className="w-1/3 px-4 py-2 font-medium text-[var(--j-key)]">{k}</th>
                    <td className="px-4 py-2 break-all">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}
        {tab === 'raw' && <pre className="p-4 font-mono text-sm whitespace-pre-wrap break-all">{res.body}</pre>}
      </div>
    </div>
  )
}

const Center = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">{children}</div>
)
const Meta = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <span className="flex items-baseline gap-1.5"><span className="text-xs text-muted">{label}</span>{children}</span>
)

function fmtSize(n: number, t: ReturnType<typeof useT>['t']) {
  if (n < 1024) return t('bytes', { n })
  if (n < 1024 * 1024) return t('kb', { n: (n / 1024).toFixed(1) })
  return t('mb', { n: (n / 1024 / 1024).toFixed(1) })
}
