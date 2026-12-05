import { handleMockRequest } from '@/app/api/mock/mockServer'
import { getApiMode } from './apiMode'
import { API_BASE_URL } from '@/app/api/core/config'
import { buildApiError, networkError } from './errors'
import { tokenStorage } from './tokenStorage'

type Method = 'GET' | 'POST' | 'DELETE'

interface RequestOptions {
  method?: Method
  body?: unknown
  /** Send the Bearer token. */
  auth?: boolean
  headers?: Record<string, string>
  signal?: AbortSignal
}

let unauthorizedHandler: (() => void) | null = null

/** Registered by AuthProvider so any 401 on a protected call ends the session. */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = false, headers = {}, signal } = options
  const finalHeaders: Record<string, string> = { Accept: 'application/json', ...headers }

  if (body !== undefined) finalHeaders['Content-Type'] = 'application/json'
  if (auth) {
    const token = tokenStorage.getToken()
    if (token) finalHeaders.Authorization = `Bearer ${token}`
  }
  const payload = body !== undefined ? JSON.stringify(body) : undefined

  let response: Response
  try {
    // Demo mode routes the identical request to the in-browser implementation of the same contract.
    response =
      getApiMode() === 'demo'
        ? await handleMockRequest({ method, path, headers: finalHeaders, body: payload })
        : await fetch(`${API_BASE_URL}${path}`, { method, headers: finalHeaders, body: payload, signal })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err
    throw networkError()
  }

  const text = await response.text().catch(() => '')

  if (!response.ok) {
    const error = buildApiError(response.status, text)
    if (auth && response.status === 401) unauthorizedHandler?.()
    throw error
  }

  if (!text) return undefined as T
  try {
    return JSON.parse(text) as T
  } catch {
    return text as T
  }
}
