import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { useT } from '../i18n'
import type { Auth, AuthType } from '../types'

const field = 'w-full rounded-lg border border-line bg-surface px-3 py-2 font-mono text-sm placeholder:text-muted/60'
const TYPES: [AuthType, 'authNone' | 'authBearer' | 'authBasic' | 'authApiKey'][] = [
  ['none', 'authNone'], ['bearer', 'authBearer'], ['basic', 'authBasic'], ['apikey', 'authApiKey'],
]

// Convierte la configuración en cabeceras/params que se añaden a la petición.
export function authToRequest(a: Auth): { headers: Record<string, string>; params: Record<string, string> } {
  const out = { headers: {} as Record<string, string>, params: {} as Record<string, string> }
  if (a.type === 'bearer' && a.token.trim()) out.headers.Authorization = `Bearer ${a.token.trim()}`
  if (a.type === 'basic' && (a.username || a.password)) {
    // btoa solo admite Latin1: pasamos por UTF-8.
    const bytes = new TextEncoder().encode(`${a.username}:${a.password}`)
    out.headers.Authorization = `Basic ${btoa(String.fromCharCode(...bytes))}`
  }
  if (a.type === 'apikey' && a.keyName.trim()) out[a.keyIn === 'header' ? 'headers' : 'params'][a.keyName.trim()] = a.keyValue
  return out
}

export const authActive = (a: Auth) => {
  const r = authToRequest(a)
  return Object.keys(r.headers).length + Object.keys(r.params).length > 0
}

export function AuthEditor({ auth, onChange }: { auth: Auth; onChange: (a: Auth) => void }) {
  const { t } = useT()
  const [show, setShow] = useState(false)
  const set = (patch: Partial<Auth>) => onChange({ ...auth, ...patch })
  const secret = show ? 'text' : 'password'
  const toggle = (
    <button
      type="button"
      onClick={() => setShow(!show)}
      aria-label={show ? t('hide') : t('show')}
      aria-pressed={show}
      title={show ? t('hide') : t('show')}
      className="grid size-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg"
    >
      {show ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  )
  return (
    <div className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-xs text-muted">
        {t('authType')}
        <select value={auth.type} onChange={(e) => set({ type: e.target.value as AuthType })} className="rounded-lg border border-line bg-surface px-3 py-2 text-sm text-fg">
          {TYPES.map(([v, k]) => <option key={v} value={v}>{t(k)}</option>)}
        </select>
      </label>

      {auth.type === 'none' && <p className="rounded-lg border border-dashed border-line p-6 text-center text-sm text-muted">{t('authNoneHint')}</p>}

      {auth.type === 'bearer' && (
        <div className="flex items-center gap-1">
          <input aria-label={t('token')} placeholder={t('token')} type={secret} autoComplete="off" spellCheck={false} value={auth.token} onChange={(e) => set({ token: e.target.value })} className={field} />
          {toggle}
        </div>
      )}

      {auth.type === 'basic' && (
        <>
          <input aria-label={t('username')} placeholder={t('username')} autoComplete="off" spellCheck={false} value={auth.username} onChange={(e) => set({ username: e.target.value })} className={field} />
          <div className="flex items-center gap-1">
            <input aria-label={t('password')} placeholder={t('password')} type={secret} autoComplete="off" value={auth.password} onChange={(e) => set({ password: e.target.value })} className={field} />
            {toggle}
          </div>
        </>
      )}

      {auth.type === 'apikey' && (
        <>
          <input aria-label={t('keyName')} placeholder={t('keyName')} spellCheck={false} value={auth.keyName} onChange={(e) => set({ keyName: e.target.value })} className={field} />
          <div className="flex items-center gap-1">
            <input aria-label={t('keyValue')} placeholder={t('keyValue')} type={secret} autoComplete="off" spellCheck={false} value={auth.keyValue} onChange={(e) => set({ keyValue: e.target.value })} className={field} />
            {toggle}
          </div>
          <label className="flex flex-col gap-1 text-xs text-muted">
            {t('addTo')}
            <select value={auth.keyIn} onChange={(e) => set({ keyIn: e.target.value as Auth['keyIn'] })} className="rounded-lg border border-line bg-surface px-3 py-2 text-sm text-fg">
              <option value="header">{t('inHeader')}</option>
              <option value="query">{t('inQuery')}</option>
            </select>
          </label>
        </>
      )}
      {auth.type !== 'none' && <p className="text-xs text-muted">{t('authSecretHint')}</p>}
    </div>
  )
}
