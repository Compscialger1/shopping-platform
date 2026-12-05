import type { CurrentUser } from '@/app/api/types/api'
import { getApiMode } from './apiMode'

// Sessions are kept per API mode so a demo token is never sent to the live backend.
const tokenKey = () => `amethyst.${getApiMode()}.token`
const userKey = () => `amethyst.${getApiMode()}.user`

export interface StoredSession {
  token: string
  user: CurrentUser
  persistent: boolean
}

function read(storage: Storage): StoredSession | null {
  try {
    const token = storage.getItem(tokenKey())
    const userRaw = storage.getItem(userKey())
    if (!token || !userRaw) return null
    const user = JSON.parse(userRaw) as CurrentUser
    if (typeof user?.userId !== 'number' || typeof user?.username !== 'string') return null
    return { token, user, persistent: storage === localStorage }
  } catch {
    return null
  }
}

/**
 * "Keep me signed in" stores the session in localStorage; otherwise sessionStorage,
 * which is cleared when the browser tab closes. This is purely client-side.
 */
export const tokenStorage = {
  load(): StoredSession | null {
    return read(sessionStorage) ?? read(localStorage)
  },
  getToken(): string | null {
    return sessionStorage.getItem(tokenKey()) ?? localStorage.getItem(tokenKey())
  },
  save(session: StoredSession) {
    this.clear()
    const storage = session.persistent ? localStorage : sessionStorage
    storage.setItem(tokenKey(), session.token)
    storage.setItem(userKey(), JSON.stringify(session.user))
  },
  updateUser(user: CurrentUser) {
    for (const storage of [sessionStorage, localStorage]) {
      if (storage.getItem(tokenKey())) storage.setItem(userKey(), JSON.stringify(user))
    }
  },
  clear() {
    for (const storage of [sessionStorage, localStorage]) {
      storage.removeItem(tokenKey())
      storage.removeItem(userKey())
    }
  },
}
