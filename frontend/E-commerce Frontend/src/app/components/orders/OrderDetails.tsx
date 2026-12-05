import { formatPrice } from '@/app/utils/format'
import ProductImage from '@/app/components/products/ProductImage'
import { readOrderItem } from './orderItems'

export default function OrderDetails({ items, names }: { items: unknown[]; names: Map<number, string> }) {
  if (items.length === 0) {
    return <p className="text-sm text-muted">Item details were not included for this order.</p>
  }

  return (
    <ul className="divide-y divide-line">
      {items.map((raw, idx) => {
        const item = readOrderItem(raw, names)
        if (!item) {
          return (
            <li key={idx} className="py-3 text-sm text-muted">
              Item details unavailable
            </li>
          )
        }
        const title = item.name ?? (item.productId !== undefined ? `Product #${item.productId}` : 'Product')
        const meta = [
          item.quantity !== undefined ? `Qty ${item.quantity}` : null,
          item.unitPrice !== undefined ? `${formatPrice(item.unitPrice)} each` : null,
        ]
          .filter(Boolean)
          .join(' · ')
        return (
          <li key={idx} className="flex items-center gap-4 py-3">
            <ProductImage name={item.name ?? ''} className="h-14 w-14 shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">{title}</p>
              <p className="mt-0.5 text-xs text-muted">{meta || 'Details unavailable'}</p>
            </div>
            {item.lineTotal !== undefined && <span className="text-sm font-semibold tabular-nums text-ink">{formatPrice(item.lineTotal)}</span>}
          </li>
        )
      })}
    </ul>
  )
}
