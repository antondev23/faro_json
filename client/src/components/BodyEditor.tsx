import { json } from '@codemirror/lang-json'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { EditorView } from '@codemirror/view'
import { tags as g } from '@lezer/highlight'
import CodeMirror from '@uiw/react-codemirror'
import { useT } from '../i18n'

export const bodyAllowed = (m: string) => m !== 'GET' && m !== 'DELETE'

// Devuelve el mensaje de error de parseo o null si es válido/vacío.
export function jsonError(text: string): string | null {
  if (!text.trim()) return null
  try {
    JSON.parse(text)
    return null
  } catch (e) {
    return (e as Error).message
  }
}

// Colores y estilo vía variables CSS: el editor sigue solo al tema claro/oscuro.
const theme = EditorView.theme({
  '&': { backgroundColor: 'var(--surface)', color: 'var(--text)', fontSize: '14px' },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.6' },
  '.cm-content': { caretColor: 'var(--accent)', padding: '8px 0' },
  '.cm-cursor': { borderLeftColor: 'var(--accent)', borderLeftWidth: '2px' },
  '.cm-gutters': { backgroundColor: 'var(--surface-2)', color: 'var(--muted)', border: 'none' },
  '.cm-activeLine': { backgroundColor: 'color-mix(in srgb, var(--surface-2) 60%, transparent)' },
  '.cm-activeLineGutter': { backgroundColor: 'var(--surface-2)', color: 'var(--text)' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': { backgroundColor: 'var(--accent-soft) !important' },
  '&.cm-focused .cm-matchingBracket': { backgroundColor: 'var(--accent-soft)', outline: '1px solid var(--accent)' },
  '.cm-placeholder': { color: 'var(--muted)', opacity: '0.6' },
})
const highlight = syntaxHighlighting(
  HighlightStyle.define([
    { tag: g.propertyName, color: 'var(--j-key)' },
    { tag: g.string, color: 'var(--j-str)' },
    { tag: g.number, color: 'var(--j-num)' },
    { tag: [g.bool, g.null], color: 'var(--j-lit)' },
    { tag: [g.brace, g.squareBracket, g.separator], color: 'var(--muted)' },
  ]),
)
// basicSetup (por defecto) ya incluye autocierre de {} [] "" '', números de línea, sangría y paréntesis coincidentes.
const extensions = [json(), theme, highlight]

export function BodyEditor({ method, value, onChange }: { method: string; value: string; onChange: (v: string) => void }) {
  const { t } = useT()
  if (!bodyAllowed(method)) {
    return <p className="rounded-lg border border-dashed border-line p-6 text-center text-sm text-muted">{t('bodyNotAllowed', { method })}</p>
  }
  const err = jsonError(value)
  const format = () => {
    try { onChange(JSON.stringify(JSON.parse(value), null, 2)) } catch { /* el error ya se muestra */ }
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted">{t('bodyJsonHint')}</span>
        <button onClick={format} disabled={!value.trim() || !!err} className="rounded px-2 py-1 text-accent hover:bg-accent-soft disabled:text-muted disabled:hover:bg-transparent">{t('format')}</button>
      </div>
      <div className={`overflow-hidden rounded-lg border transition-colors hover:border-muted/60 focus-within:border-accent ${err ? 'border-err/60' : 'border-line'}`}>
        <CodeMirror
          value={value}
          onChange={onChange}
          extensions={extensions}
          theme="none"
          minHeight="10rem"
          maxHeight="26rem"
          placeholder={'{\n  "clave": "valor"\n}'}
          aria-label={t('body')}
        />
      </div>
      {value.trim() && (
        <p role="status" className={`text-xs ${err ? 'text-err' : 'text-ok'}`}>{err ? t('jsonInvalid', { detail: err }) : t('jsonValid')}</p>
      )}
    </div>
  )
}
