export type ApiErrorKind = 'network' | 'unauthorized' | 'not-found' | 'conflict' | 'validation' | 'server' | 'unknown'

export class ApiRequestError extends Error {
  status: number
  kind: ApiErrorKind
  /** Message extracted from the backend response, before humanizing. */
  rawMessage: string | null

  constructor(opts: { status: number; kind: ApiErrorKind; message: string; rawMessage: string | null }) {
    super(opts.message)
    this.name = 'ApiRequestError'
    this.status = opts.status
    this.kind = opts.kind
    this.rawMessage = opts.rawMessage
  }
}

/** Pulls a human-readable message out of any of the documented error formats. */
export function extractBackendMessage(body: string): string | null {
  const text = body.trim()
  if (!text) return null
  // Never surface HTML error pages.
  if (text.startsWith('<')) return null

  let parsed: unknown = text
  try {
    parsed = JSON.parse(text)
  } catch {
    // Plain text body; keep as-is if it looks like a short message.
    return text.length <= 240 ? text : null
  }

  if (typeof parsed === 'string') return parsed.trim() || null
  if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>
    for (const key of ['error', 'message', 'detail']) {
      const value = obj[key]
      if (typeof value === 'string' && value.trim()) return value.trim()
    }
  }
  return null
}

function kindForStatus(status: number): ApiErrorKind {
  if (status === 0) return 'network'
  if (status === 401 || status === 403) return 'unauthorized'
  if (status === 404) return 'not-found'
  if (status === 409) return 'conflict'
  if (status === 400 || status === 422) return 'validation'
  if (status >= 500) return 'server'
  return 'unknown'
}

const INSUFFICIENT_STOCK = /insufficient stock for (.+?) \(available:\s*(\d+),\s*requested:\s*(\d+)\)/i

/** Maps backend messages to friendly copy. Unknown messages fall back to status-based copy. */
export function humanizeError(status: number, raw: string | null): string {
  const msg = raw ?? ''
  const lower = msg.toLowerCase()

  const stock = msg.match(INSUFFICIENT_STOCK)
  if (stock) {
    const [, name, available, requested] = stock
    return Number(available) === 0
      ? `${name} is out of stock. Please remove it from your cart to continue.`
      : `Only ${available} of ${name} available, but ${requested} requested. Please reduce the quantity in your cart.`
  }
  if (lower === 'cart is empty') return 'Your cart is empty. Add products before placing an order.'
  if (lower === 'product not found') return 'This product could not be found. It may no longer be available.'
  if (lower.includes('quantity must be positive')) return 'Quantity must be a positive number.'
  if (lower.includes('missing token') || lower.includes('invalid token') || lower.includes('expired')) {
    return 'Your session has expired. Please sign in again.'
  }

  switch (kindForStatus(status)) {
    case 'network':
      return "We couldn't reach the server. Please check your connection and try again."
    case 'unauthorized':
      return 'Your session has expired. Please sign in again.'
    case 'not-found':
      return msg && msg.length < 120 && !lower.includes('internal') ? msg : 'The requested resource could not be found.'
    case 'conflict':
      return msg && msg.length < 160 ? msg : 'This request conflicts with the current state. Please refresh and try again.'
    case 'validation':
      return msg && msg.length < 160 ? msg : 'Some information was invalid. Please review and try again.'
    case 'server':
      return 'Something went wrong on our side. Please try again in a moment.'
    default:
      return msg && msg.length < 160 ? msg : 'An unexpected error occurred. Please try again.'
  }
}

export function buildApiError(status: number, body: string): ApiRequestError {
  const rawMessage = extractBackendMessage(body)
  return new ApiRequestError({
    status,
    kind: kindForStatus(status),
    rawMessage,
    message: humanizeError(status, rawMessage),
  })
}

export function networkError(): ApiRequestError {
  return new ApiRequestError({ status: 0, kind: 'network', rawMessage: null, message: humanizeError(0, null) })
}

/** Safe message for any thrown value. */
export function getErrorMessage(err: unknown, fallback = 'An unexpected error occurred. Please try again.'): string {
  if (err instanceof ApiRequestError) return err.message
  return fallback
}
