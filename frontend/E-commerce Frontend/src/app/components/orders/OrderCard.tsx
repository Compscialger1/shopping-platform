import { useId, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { formatDate, formatOrderRef, formatPrice, pluralize } from '@/app/utils/format'
import type { OrderHistoryEntry } from '@/app/api/types/api'
import OrderDetails from './OrderDetails'
import { countUnits } from './orderItems'

export default function OrderCard({
  order,
  names,
  defaultOpen = false,
  highlight = false,
}: {
  order: OrderHistoryEntry
  names: Map<number, string>
  defaultOpen?: boolean
  highlight?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  const panelId = useId()
  const items = Array.isArray(order.items) ? order.items : []
  const count = countUnits(items)

  return (
    <li className={`rounded-2xl border transition-colors ${open ? 'border-line-strong' : 'border-line hover:border-line-strong'}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        className="grid w-full grid-cols-[1fr_auto_auto] items-center gap-x-4 gap-y-1 px-5 py-5 text-left sm:grid-cols-[1.2fr_1fr_1fr_auto] sm:px-6"
      >
        <span className="min-w-0">
          <span className="flex items-center gap-2">
            <span className="text-[15px] font-semibold text-ink">Order {formatOrderRef(order.orderId)}</span>
            {highlight && <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">New</span>}
          </span>
          <span className="mt-0.5 block text-[13px] text-muted">{formatDate(order.createdAt)}</span>
        </span>
        <span className="hidden text-sm text-muted sm:block">
          {items.length > 0 ? (count.isUnits ? pluralize(count.value, 'item') : pluralize(count.value, 'product')) : '—'}
        </span>
        <span className="text-right text-[15px] font-semibold tabular-nums text-ink sm:text-left">{formatPrice(order.total)}</span>
        <ChevronDown size={18} className={`text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      <div id={panelId} hidden={!open} className="border-t border-line px-5 pb-3 pt-2 sm:px-6">
        <OrderDetails items={items} names={names} />
      </div>
    </li>
  )
}
