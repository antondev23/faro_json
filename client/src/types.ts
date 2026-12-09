export const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const
export type Method = (typeof METHODS)[number]

export type AuthType = 'none' | 'bearer' | 'basic' | 'apikey'
export type Auth = {
  type: AuthType
  token: string
  username: string
  password: string
  keyName: string
  keyValue: string
  keyIn: 'header' | 'query'
}
export const emptyAuth: Auth = { type: 'none', token: '', username: '', password: '', keyName: '', keyValue: '', keyIn: 'header' }

export type Row = { id: number; key: string; value: string; enabled: boolean }

// Contrato de POST /api/execute (ver plan, sección 4).
export type ExecuteRequest = {
  method: Method
  url: string
  headers: Record<string, string>
  params: Record<string, string>
  body: string | null
}
export type ExecuteResponse = {
  status: number
  statusText: string
  headers: Record<string, string>
  body: string
  durationMs: number
  size: number
}

// Error con clave de i18n para mostrarlo traducido.
export class ApiError extends Error {
  code: 'errNetwork' | 'errTimeout' | 'errServer' | 'errBlocked' | 'errUnknown' | 'cancelled'
  status?: number
  detail?: string
  constructor(code: ApiError['code'], status?: number, detail?: string) {
    super(code)
    this.code = code
    this.status = status
    this.detail = detail
  }
}
