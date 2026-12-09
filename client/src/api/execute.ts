import { ApiError, type ExecuteRequest, type ExecuteResponse } from '../types'

export async function execute(req: ExecuteRequest, signal: AbortSignal): Promise<ExecuteResponse> {
  let res: Response
  try {
    res = await fetch('/api/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
      signal,
    })
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') throw new ApiError('cancelled')
    throw new ApiError('errNetwork')
  }
  const data: unknown = await res.json().catch(() => null)
  if (!res.ok) {
    // Se asume { error: string } del backend; sin contrato final todavía.
    const detail = (data as { error?: string } | null)?.error
    const code = res.status === 504 || res.status === 408 ? 'errTimeout' : res.status === 400 || res.status === 403 ? 'errBlocked' : 'errServer'
    throw new ApiError(code, res.status, detail)
  }
  if (!data || typeof (data as ExecuteResponse).status !== 'number') throw new ApiError('errUnknown')
  return data as ExecuteResponse
}
