import { apiRequest } from '@/app/api/core/apiClient'
import { REGISTER_PATH } from '@/app/api/core/config'
import type { CurrentUser, LoginRequest, LoginResponse, RegisterRequest } from '@/app/api/types/api'

export const authService = {
  login: (credentials: LoginRequest) => apiRequest<LoginResponse>('/auth/login', { method: 'POST', body: credentials }),
  /** Undocumented endpoint: the response may or may not include a token, so callers handle both. */
  register: (details: RegisterRequest) => apiRequest<unknown>(REGISTER_PATH, { method: 'POST', body: details }),
  me: () => apiRequest<CurrentUser>('/me', { auth: true }),
}
