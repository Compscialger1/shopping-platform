import { CURRENCY } from '@/app/api/core/config'

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: CURRENCY })

export function formatPrice(value: number): string {
  return Number.isFinite(value) ? currency.format(value) : '—'
}

/** Backend timestamps have microseconds and no zone (e.g. 2026-11-28T20:42:51.994584). */
export function parseApiDate(value: string): Date | null {
  if (!value) return null
  const normalized = value.replace(/(\.\d{3})\d+/, '$1')
  const date = new Date(normalized)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatDate(value: string, withTime = true): string {
  const date = parseApiDate(value)
  if (!date) return value || '—'
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    ...(withTime ? { timeStyle: 'short' } : {}),
  }).format(date)
}

export function formatOrderRef(id: number): string {
  return `#${String(id).padStart(5, '0')}`
}

export function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`
}

export function initials(name: string): string {
  const parts = name.trim().split(/[\s._-]+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}
