/**
 * Types mirror the documented backend contract exactly.
 * Do not add fields here that the API does not document.
 */

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  userId: number
  username: string
}

/**
 * Registration is NOT in the supplied API documentation. This shape mirrors
 * LoginRequest; see REGISTER_PATH in lib/config.ts.
 */
export interface RegisterRequest {
  username: string
  password: string
}

export interface CurrentUser {
  userId: number
  username: string
}

export interface Product {
  id: number
  name: string
  price: number
  stock: number
}

export interface CartItem {
  productId: number
  name: string
  price: number
  quantity: number
  lineTotal: number
}

export interface CartResponse {
  items: CartItem[]
  total: number
}

export interface AddCartItemRequest {
  productId: number
  quantity: number
}

/** Product ID (as string key) -> quantity, returned by /cart/add and /cart/remove. */
export type CartMap = Record<string, number>

export interface OrderItem {
  id: number
  priceAtPurchase: number
  productId: number
  quantity: number
}

export interface OrderResponse {
  createdAt: string
  id: number
  idempotencyKey: string | null
  items: OrderItem[]
  total: number
  userId: number
}

export interface OrderHistoryEntry {
  orderId: number
  createdAt: string
  total: number
  /** Item structure inside order history is not confirmed by the API docs. */
  items: unknown[]
}

export interface StockSnapshotItem {
  productId: number
  name: string
  stock: number
}

export interface OrderHistoryResponse {
  orders: OrderHistoryEntry[]
  stock: StockSnapshotItem[]
}

/** Documented error formats: standard envelope, `{ error }`, or a plain JSON string. */
export type ApiError =
  | { timestamp: string; status: number; error: string }
  | { error: string }
  | string

/** /health has two observed formats; both are accepted. */
export type HealthResponse = { status: string; db?: string }
