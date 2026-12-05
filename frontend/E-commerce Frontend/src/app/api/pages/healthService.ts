import { apiRequest } from '@/app/api/core/apiClient'
import type { HealthResponse } from '@/app/api/types/api'

export const healthService = {
  /** Accepts both observed formats: {status:"ok",db:"up"} and {status:"UP"}. */
  async isUp(): Promise<boolean> {
    try {
      const res = await apiRequest<HealthResponse>('/health')
      const status = typeof res === 'object' && res ? String(res.status ?? '').toLowerCase() : ''
      return status === 'ok' || status === 'up'
    } catch {
      return false
    }
  },
}
