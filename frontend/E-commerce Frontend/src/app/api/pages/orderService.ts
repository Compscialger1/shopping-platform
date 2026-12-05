import { apiRequest } from '@/app/api/core/apiClient'
import { SEND_IDEMPOTENCY_KEY } from '@/app/api/core/config'
import type { OrderHistoryResponse, OrderResponse } from '@/app/api/types/api'

export const orderService = {
  /** No request body is documented; only the optional Idempotency-Key header. */
  placeOrder: (idempotencyKey?: string) =>
    apiRequest<OrderResponse>('/order', {
      method: 'POST',
      auth: true,
      headers: idempotencyKey && SEND_IDEMPOTENCY_KEY ? { 'Idempotency-Key': idempotencyKey } : undefined,
    }),
  getHistory: () => apiRequest<OrderHistoryResponse>('/order/history', { auth: true }),
}
