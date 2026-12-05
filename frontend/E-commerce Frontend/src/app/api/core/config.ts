export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || 'http://localhost:8080'

export const LOW_STOCK_THRESHOLD = 5

export const CURRENCY = 'DZD'

/**
 * POST /order sends the documented optional Idempotency-Key header. Set
 * VITE_SEND_IDEMPOTENCY_KEY=false if the backend's CORS policy does not allow it.
 */
export const SEND_IDEMPOTENCY_KEY = import.meta.env.VITE_SEND_IDEMPOTENCY_KEY !== 'false'

/**
 * Sign-up endpoint. It is NOT part of the supplied API documentation, so it is
 * isolated here; override with VITE_REGISTER_PATH to match the backend.
 */
export const REGISTER_PATH = (import.meta.env.VITE_REGISTER_PATH as string | undefined) || '/auth/register'
