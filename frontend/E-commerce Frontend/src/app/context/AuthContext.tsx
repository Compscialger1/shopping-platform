import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { setUnauthorizedHandler } from '@/app/api/core/apiClient'
import { ApiRequestError } from '@/app/api/core/errors'
import { tokenStorage } from '@/app/api/core/tokenStorage'
import { authService } from '@/app/api/pages/authService'
import type { CurrentUser, LoginRequest, LoginResponse, RegisterRequest } from '@/app/api/types/api'
import { useToast } from './ToastContext'

type AuthStatus = 'checking' | 'authenticated' | 'anonymous'

interface AuthApi {
  status: AuthStatus
  user: CurrentUser | null
  isAuthenticated: boolean
  persistent: boolean
  login: (credentials: LoginRequest, remember: boolean) => Promise<CurrentUser>
  register: (details: RegisterRequest, remember: boolean) => Promise<CurrentUser>
  logout: () => void
  refreshUser: () => Promise<CurrentUser>
}

const AuthContext = createContext<AuthApi | null>(null)

function isLoginResponse(value: unknown): value is LoginResponse {
  if (!value || typeof value !== 'object') return false
  const v = value as Record<string, unknown>
  return typeof v.token === 'string' && typeof v.userId === 'number' && typeof v.username === 'string'
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const toast = useToast()
  const navigate = useNavigate()
  const initial = useRef(tokenStorage.load())
  const [user, setUser] = useState<CurrentUser | null>(initial.current?.user ?? null)
  const [persistent, setPersistent] = useState(initial.current?.persistent ?? false)
  const [status, setStatus] = useState<AuthStatus>(initial.current ? 'checking' : 'anonymous')
  const expiring = useRef(false)

  const clearSession = useCallback(() => {
    tokenStorage.clear()
    setUser(null)
    setStatus('anonymous')
  }, [])

  // Any 401 on a protected request ends the session once.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (expiring.current || !tokenStorage.getToken()) return
      expiring.current = true
      clearSession()
      toast.error('Session expired', 'Please sign in again to continue.')
      navigate('/login', { replace: true })
      setTimeout(() => (expiring.current = false), 500)
    })
    return () => setUnauthorizedHandler(null)
  }, [clearSession, navigate, toast])

  // Validate a restored session against /me.
  useEffect(() => {
    if (!initial.current) return
    let active = true
    authService
      .me()
      .then((me) => {
        if (!active) return
        setUser(me)
        tokenStorage.updateUser(me)
        setStatus('authenticated')
      })
      .catch((err) => {
        if (!active) return
        // Server unreachable: keep the stored session so the UI stays usable.
        if (err instanceof ApiRequestError && err.kind === 'unauthorized') clearSession()
        else if (tokenStorage.getToken()) setStatus('authenticated')
      })
    return () => {
      active = false
    }
  }, [clearSession])

  const startSession = useCallback((res: LoginResponse, remember: boolean) => {
    const me: CurrentUser = { userId: res.userId, username: res.username }
    tokenStorage.save({ token: res.token, user: me, persistent: remember })
    setPersistent(remember)
    setUser(me)
    setStatus('authenticated')
    return me
  }, [])

  const login = useCallback(
    async (credentials: LoginRequest, remember: boolean) => startSession(await authService.login(credentials), remember),
    [startSession],
  )

  // If registration already returns a login-style payload use it; otherwise sign in with the same credentials.
  const register = useCallback(
    async (details: RegisterRequest, remember: boolean) => {
      const res = await authService.register(details)
      if (isLoginResponse(res)) return startSession(res, remember)
      return login(details, remember)
    },
    [login, startSession],
  )

  const logout = useCallback(() => {
    clearSession()
    toast.success('Logged out successfully', 'See you again soon.')
    navigate('/login', { replace: true })
  }, [clearSession, navigate, toast])

  const refreshUser = useCallback(async () => {
    const me = await authService.me()
    setUser(me)
    tokenStorage.updateUser(me)
    return me
  }, [])

  const value = useMemo<AuthApi>(
    () => ({ status, user, isAuthenticated: status === 'authenticated', persistent, login, register, logout, refreshUser }),
    [status, user, persistent, login, register, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
