import { LOW_STOCK_THRESHOLD } from '@/app/api/core/config'

export type StockLevel = 'out' | 'low' | 'in'

export function stockLevel(stock: number): StockLevel {
  if (stock <= 0) return 'out'
  if (stock <= LOW_STOCK_THRESHOLD) return 'low'
  return 'in'
}

export function stockLabel(stock: number): string {
  const level = stockLevel(stock)
  if (level === 'out') return 'Sold out'
  if (level === 'low') return `Only ${stock} left`
  return `${stock} in stock`
}

export const STOCK_TONE: Record<StockLevel, string> = {
  out: 'text-danger',
  low: 'text-[#b26c12]',
  in: 'text-success',
}
