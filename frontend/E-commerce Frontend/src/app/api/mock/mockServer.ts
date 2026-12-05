import { REGISTER_PATH } from '@/app/api/core/config'
import type { CartMap, CartResponse, LoginRequest, OrderHistoryResponse, OrderResponse, Product, RegisterRequest } from '@/app/api/types/api'
import { DEMO_PRODUCTS, DEMO_USERS } from './demoData'

/**
 * In-browser stand-in for the backend, used only in demo mode. It implements the
 * documented endpoints exactly (paths, methods, headers, payloads, error formats)
 * and persists state in localStorage so carts and orders survive reloads.
 */

interface DemoDb {
  version: 1
  products: Product[]
  carts: Record<string, CartMap>
  orders: OrderResponse[]
  sessions: Record<string, number>
  users: DemoUser[]
  nextUserId: number
  nextOrderId: number
  nextOrderItemId: number
}

interface DemoUser {
  userId: number
  username: string
  password: string
}

interface MockRequest {
  method: string
  path: string
  headers: Record<string, string>
  body?: string
}

type Result = { status: number; body: unknown }

const DB_KEY = 'amethyst.demo.db'

function seed(): DemoDb {
  return {
    version: 1,
    products: DEMO_PRODUCTS.map((p) => ({ ...p })),
    carts: {},
    orders: [],
    sessions: {},
    users: DEMO_USERS.map((u) => ({ ...u })),
    nextUserId: DEMO_USERS.length + 1,
    nextOrderId: 1,
    nextOrderItemId: 1,
  }
}

function load(): DemoDb {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) {
      const db = JSON.parse(raw) as DemoDb
      if (db?.version === 1 && Array.isArray(db.products)) {
        // Stores saved before sign-up existed have no user list yet.
        if (!Array.isArray(db.users)) {
          db.users = DEMO_USERS.map((u) => ({ ...u }))
          db.nextUserId = DEMO_USERS.length + 1
        }
        return db
      }
    }
  } catch {
    // Corrupt or unavailable storage: start from the seed.
  }
  return seed()
}

function save(db: DemoDb) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db))
  } catch {
    // Storage full or unavailable: changes last for this page only.
  }
}

export function resetDemoData() {
  try {
    localStorage.removeItem(DB_KEY)
  } catch {
    // Nothing to reset.
  }
}

const pad = (n: number, width = 2) => String(n).padStart(width, '0')

/** Backend format: local time, microseconds, no zone, e.g. 2026-11-28T20:42:51.994584. */
function timestamp(d = new Date()) {
  const micros = pad(Math.floor(Math.random() * 1000), 3)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}${micros}`
}

const round = (n: number) => Math.round(n * 100) / 100
const ok = (body: unknown): Result => ({ status: 200, body })
/** Error format A: the standard envelope. */
const envelope = (status: number, error: string): Result => ({ status, body: { timestamp: timestamp(), status, error } })

function header(req: MockRequest, name: string) {
  const key = Object.keys(req.headers).find((k) => k.toLowerCase() === name.toLowerCase())
  return key ? req.headers[key] : undefined
}

function parseJson(body?: string): unknown {
  try {
    return body ? JSON.parse(body) : undefined
  } catch {
    return undefined
  }
}

function cartView(db: DemoDb, cart: CartMap): CartResponse {
  const items = Object.entries(cart).flatMap(([id, quantity]) => {
    const p = db.products.find((x) => x.id === Number(id))
    return p ? [{ productId: p.id, name: p.name, price: p.price, quantity, lineTotal: round(p.price * quantity) }] : []
  })
  return { items, total: round(items.reduce((sum, i) => sum + i.lineTotal, 0)) }
}

function route(req: MockRequest): Result {
  const db = load()
  const method = req.method.toUpperCase()
  const path = req.path.split('?')[0]

  if (method === 'GET' && path === '/health') return ok({ status: 'UP' })

  if (method === 'POST' && path === '/auth/login') {
    const body = parseJson(req.body) as Partial<LoginRequest> | undefined
    if (!body?.username || !body?.password) return envelope(400, 'username and password are required')
    const user = db.users.find((u) => u.username === body.username && u.password === body.password)
    if (!user) return envelope(401, 'invalid credentials')
    const token = `demo.${user.userId}.${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
    db.sessions[token] = user.userId
    save(db)
    return ok({ token, userId: user.userId, username: user.username })
  }

  // Demo-only stand-in for registration, which the API documentation does not cover.
  if (method === 'POST' && path === REGISTER_PATH) {
    const body = parseJson(req.body) as Partial<RegisterRequest> | undefined
    const username = typeof body?.username === 'string' ? body.username.trim() : ''
    if (!username || !body?.password) return envelope(400, 'username and password are required')
    if (db.users.some((u) => u.username.toLowerCase() === username.toLowerCase())) return envelope(409, 'username already exists')
    const user = { userId: db.nextUserId++, username, password: body.password }
    db.users.push(user)
    const token = `demo.${user.userId}.${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
    db.sessions[token] = user.userId
    save(db)
    return { status: 201, body: { token, userId: user.userId, username: user.username } }
  }

  if (method === 'GET' && path === '/catalog') return ok(db.products)

  // Everything below requires a Bearer token.
  const auth = header(req, 'Authorization')
  if (!auth?.startsWith('Bearer ')) return { status: 401, body: { error: 'missing token' } } // Error format C
  const user = db.users.find((u) => u.userId === db.sessions[auth.slice(7).trim()])
  if (!user) return envelope(401, 'invalid token')
  const cart: CartMap = (db.carts[user.userId] ??= {})

  if (method === 'GET' && path === '/me') return ok({ userId: user.userId, username: user.username })

  if (method === 'GET' && path === '/cart') return ok(cartView(db, cart))

  if (method === 'POST' && path === '/cart/add') {
    const body = parseJson(req.body) as { productId?: unknown; quantity?: unknown } | undefined
    const quantity = Number(body?.quantity)
    if (!Number.isInteger(quantity) || quantity <= 0) return { status: 400, body: 'Quantity must be positive' } // Error format B
    const product = db.products.find((p) => p.id === Number(body?.productId))
    if (!product) return envelope(404, 'Product not found')
    cart[product.id] = (cart[product.id] ?? 0) + quantity
    save(db)
    return ok(cart)
  }

  const remove = path.match(/^\/cart\/remove\/(\d+)$/)
  if (method === 'DELETE' && remove) {
    delete cart[remove[1]]
    save(db)
    return ok(cart)
  }

  if (method === 'POST' && path === '/order') {
    const key = header(req, 'Idempotency-Key') ?? null
    if (key) {
      const existing = db.orders.find((o) => o.userId === user.userId && o.idempotencyKey === key)
      if (existing) return ok(existing)
    }
    const lines = Object.entries(cart)
    if (lines.length === 0) return envelope(400, 'Cart is empty')
    for (const [id, quantity] of lines) {
      const p = db.products.find((x) => x.id === Number(id))
      if (!p) return envelope(404, 'Product not found')
      if (quantity > p.stock) return envelope(409, `insufficient stock for ${p.name} (available: ${p.stock}, requested: ${quantity})`)
    }
    const items = lines.map(([id, quantity]) => {
      const p = db.products.find((x) => x.id === Number(id))!
      p.stock -= quantity
      return { id: db.nextOrderItemId++, priceAtPurchase: p.price, productId: p.id, quantity }
    })
    const order: OrderResponse = {
      createdAt: timestamp(),
      id: db.nextOrderId++,
      idempotencyKey: key,
      items,
      total: round(items.reduce((sum, i) => sum + i.priceAtPurchase * i.quantity, 0)),
      userId: user.userId,
    }
    db.orders.push(order)
    db.carts[user.userId] = {}
    save(db)
    return ok(order)
  }

  if (method === 'GET' && path === '/order/history') {
    const history: OrderHistoryResponse = {
      orders: db.orders
        .filter((o) => o.userId === user.userId)
        .map((o) => ({ orderId: o.id, createdAt: o.createdAt, total: o.total, items: o.items })),
      stock: db.products.map((p) => ({ productId: p.id, name: p.name, stock: p.stock })),
    }
    return ok(history)
  }

  return envelope(404, 'Not Found')
}

export async function handleMockRequest(req: MockRequest): Promise<Response> {
  // Simulated network latency so loading states behave as they do against the backend.
  await new Promise((resolve) => setTimeout(resolve, 200 + Math.random() * 350))
  const { status, body } = route(req)
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}
