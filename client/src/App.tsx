import { useRef, useState } from 'react'
import { execute } from './api/execute'
import { AuthEditor, authActive, authToRequest } from './components/AuthEditor'
import { BodyEditor, bodyAllowed, jsonError } from './components/BodyEditor'
import { KeyValueEditor, newRow } from './components/KeyValueEditor'
import { ResponseViewer, type ResponseState } from './components/ResponseViewer'
import { Tabs } from './components/Tabs'
import { TopBar } from './components/TopBar'
import { useT } from './i18n'
import { ApiError, emptyAuth, METHODS, type Auth, type Method, type Row } from './types'

type Tab = 'params' | 'headers' | 'auth' | 'body'
const METHOD_COLOR: Record<Method, string> = { GET: 'var(--m-get)', POST: 'var(--m-post)', PUT: 'var(--m-put)', PATCH: 'var(--m-patch)', DELETE: 'var(--m-delete)' }
const toRecord = (rows: Row[]) =>
  Object.fromEntries(rows.filter((r) => r.enabled && r.key.trim()).map((r) => [r.key.trim(), r.value]))
const count = (rows: Row[]) => rows.filter((r) => r.enabled && r.key.trim()).length

export default function App() {
  const { t } = useT()
  const [method, setMethod] = useState<Method>('GET')
  const [url, setUrl] = useState('')
  const [params, setParams] = useState([newRow()])
  const [headers, setHeaders] = useState([newRow()])
  const [auth, setAuth] = useState<Auth>(emptyAuth)
  const [body, setBody] = useState('')
  const [tab, setTab] = useState<Tab>('params')
  const [state, setState] = useState<ResponseState>({ kind: 'idle' })
  const abort = useRef<AbortController | null>(null)
  const loading = state.kind === 'loading'

  const send = async () => {
    const raw = url.trim()
    if (!raw) return setState({ kind: 'error', message: t('errUrlEmpty') })
    try {
      const u = new URL(raw)
      if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error()
    } catch {
      return setState({ kind: 'error', message: t('errUrlInvalid') })
    }
    const hasBody = bodyAllowed(method) && body.trim() !== ''
    if (hasBody && jsonError(body)) {
      setTab('body')
      return setState({ kind: 'error', message: t('jsonInvalid', { detail: jsonError(body)! }) })
    }
    const ctrl = new AbortController()
    abort.current = ctrl
    setState({ kind: 'loading' })
    try {
      const a = authToRequest(auth)
      const res = await execute(
        { method, url: raw, params: { ...toRecord(params), ...a.params }, headers: { ...toRecord(headers), ...a.headers }, body: hasBody ? body : null },
        ctrl.signal,
      )
      setState({ kind: 'done', res })
    } catch (e) {
      const err = e instanceof ApiError ? e : new ApiError('errUnknown')
      const base = t(err.code, { status: err.status ?? '' })
      setState({ kind: 'error', message: err.detail ? `${base} ${err.detail}` : base })
    }
  }

  return (
    <div className="flex h-dvh flex-col">
      <TopBar />
      <main className="grid min-h-0 flex-1 grid-rows-[auto_1fr] gap-px bg-line lg:grid-cols-2 lg:grid-rows-1">
        <section aria-label={t('request')} className="flex min-h-0 flex-col gap-4 overflow-auto bg-bg p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (loading) abort.current?.abort()
              else void send()
            }}
            className="flex gap-2"
          >
            <select
              aria-label={t('method')}
              value={method}
              onChange={(e) => setMethod(e.target.value as Method)}
              style={{ color: METHOD_COLOR[method], borderColor: METHOD_COLOR[method] }}
              className="rounded-lg border-2 bg-surface px-3 font-mono text-sm font-bold"
            >
              {METHODS.map((m) => <option key={m} style={{ color: METHOD_COLOR[m] }}>{m}</option>)}
            </select>
            <input
              type="text"
              inputMode="url"
              aria-label="URL"
              placeholder={t('urlPlaceholder')}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              spellCheck={false}
              autoFocus
              className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 py-2.5 font-mono text-sm placeholder:text-muted/60"
            />
            <button
              type="submit"
              className={`rounded-lg px-5 text-sm font-semibold transition-colors ${loading ? 'border border-line bg-surface text-fg hover:border-err hover:bg-err/10 hover:text-err' : 'bg-accent text-accent-fg hover:brightness-110 active:brightness-95'}`}
            >
              {loading ? t('cancel') : t('send')}
            </button>
          </form>
          <div className="flex flex-col gap-3">
            <Tabs
              label={t('request')}
              active={tab}
              onChange={setTab}
              tabs={[
                { id: 'params', label: t('params'), badge: count(params) || undefined },
                { id: 'headers', label: t('headers'), badge: count(headers) || undefined },
                { id: 'auth', label: t('auth'), badge: authActive(auth) ? '•' : undefined },
                { id: 'body', label: t('body'), badge: bodyAllowed(method) && body.trim() ? '•' : undefined },
              ]}
            />
            {tab === 'params' && <KeyValueEditor rows={params} onChange={setParams} />}
            {tab === 'headers' && <KeyValueEditor rows={headers} onChange={setHeaders} />}
            {tab === 'auth' && <AuthEditor auth={auth} onChange={setAuth} />}
            {tab === 'body' && <BodyEditor method={method} value={body} onChange={setBody} />}
          </div>
        </section>
        <section aria-label={t('response')} className="flex min-h-0 flex-col bg-surface">
          <h2 className="border-b border-line px-4 py-2.5 text-xs font-semibold tracking-wider text-muted uppercase">{t('response')}</h2>
          <ResponseViewer state={state} />
        </section>
      </main>
    </div>
  )
}
