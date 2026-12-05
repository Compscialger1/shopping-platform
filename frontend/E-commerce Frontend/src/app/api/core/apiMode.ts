import { API_BASE_URL } from '@/app/api/core/config'

export type ApiMode = 'live' | 'demo'
export type ApiModeReason = 'preference' | 'env' | 'auto'

export interface ResolvedApiMode {
  mode: ApiMode
  reason: ApiModeReason
  /** Result of the startup /health probe; null when no probe was needed. */
  liveReachable: boolean | null
}

const PREFERENCE_KEY = 'amethyst.api-mode'
let currentMode: ApiMode = 'live'
let resolving: Promise<ResolvedApiMode> | null = null

export function getApiMode(): ApiMode {
  return currentMode
}

function readPreference(): ApiMode | null {
  try {
    const value = localStorage.getItem(PREFERENCE_KEY)
    return value === 'live' || value === 'demo' ? value : null
  } catch {
    return null
  }
}

async function probeLiveApi(timeoutMs = 2500): Promise<boolean> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(`${API_BASE_URL}/health`, { signal: controller.signal, headers: { Accept: 'application/json' } })
    return res.ok
  } catch {
    return false
  } finally {
    clearTimeout(timer)
  }
}

/**
 * Order: saved user choice, then VITE_API_MODE, then auto-detect. Auto uses the
 * live backend when GET /health answers, otherwise the clearly labelled demo store.
 */
export function resolveApiMode(): Promise<ResolvedApiMode> {
  resolving ??= (async () => {
    const preference = readPreference()
    const env = import.meta.env.VITE_API_MODE as string | undefined
    let result: ResolvedApiMode
    if (preference) result = { mode: preference, reason: 'preference', liveReachable: null }
    else if (env === 'live' || env === 'demo') result = { mode: env, reason: 'env', liveReachable: null }
    else {
      const reachable = await probeLiveApi()
      result = { mode: reachable ? 'live' : 'demo', reason: 'auto', liveReachable: reachable }
    }
    currentMode = result.mode
    return result
  })()
  return resolving
}

/** Saves the choice ('auto' clears it) and reloads so all state starts fresh. */
export function switchApiMode(preference: ApiMode | 'auto') {
  try {
    if (preference === 'auto') localStorage.removeItem(PREFERENCE_KEY)
    else localStorage.setItem(PREFERENCE_KEY, preference)
  } catch {
    // Storage unavailable: the reload falls back to auto-detection.
  }
  window.location.reload()
}
