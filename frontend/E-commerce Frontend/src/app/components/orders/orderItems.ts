import type { StockSnapshotItem } from '@/app/api/types/api'

export interface ReadableOrderItem {
  productId?: number
  name?: string
  quantity?: number
  unitPrice?: number
  lineTotal?: number
}

function num(v: unknown): number | undefined {
  return typeof v === 'number' && Number.isFinite(v) ? v : undefined
}

/**
 * Order-history item shape is not confirmed by the API docs, so only fields
 * that are actually present are read. Missing fields stay undefined.
 */
export function readOrderItem(raw: unknown, names: Map<number, string>): ReadableOrderItem | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  const productId = num(o.productId)
  const quantity = num(o.quantity)
  const unitPrice = num(o.priceAtPurchase) ?? num(o.price)
  const lineTotal = num(o.lineTotal) ?? (unitPrice !== undefined && quantity !== undefined ? unitPrice * quantity : undefined)
  const name = typeof o.name === 'string' ? o.name : productId !== undefined ? names.get(productId) : undefined
  if (productId === undefined && quantity === undefined && unitPrice === undefined && !name) return null
  return { productId, name, quantity, unitPrice, lineTotal }
}

export function namesFromStock(stock: StockSnapshotItem[]): Map<number, string> {
  return new Map(stock.map((s) => [s.productId, s.name]))
}

/** Total units if every item reports a quantity; otherwise the number of lines. */
export function countUnits(items: unknown[]): { value: number; isUnits: boolean } {
  const quantities = items.map((i) => (i && typeof i === 'object' ? num((i as Record<string, unknown>).quantity) : undefined))
  if (items.length > 0 && quantities.every((q) => q !== undefined)) {
    return { value: quantities.reduce((s: number, q) => s + (q ?? 0), 0), isUnits: true }
  }
  return { value: items.length, isUnits: false }
}
