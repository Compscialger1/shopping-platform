import type { ReactNode } from 'react'
import { formatPrice } from '@/app/utils/format'
import type { CartResponse } from '@/app/api/types/api'

export default function CartSummary({ cart, action, title = 'Order summary' }: { cart: CartResponse; action?: ReactNode; title?: string }) {
  const units = cart.items.reduce((s, i) => s + i.quantity, 0)
  return (
    <section aria-label={title} className="rounded-2xl bg-surface p-6 sm:p-8">
      <h2 className="text-lg font-semibold tracking-tight text-ink">{title}</h2>
      <dl className="mt-6 space-y-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted">
            Subtotal ({units} {units === 1 ? 'item' : 'items'})
          </dt>
          <dd className="font-medium tabular-nums text-ink">{formatPrice(cart.total)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">Products</dt>
          <dd className="font-medium text-ink">{cart.items.length}</dd>
        </div>
      </dl>
      <div className="mt-6 flex items-baseline justify-between border-t border-line-strong/70 pt-6">
        <span className="text-[15px] font-semibold text-ink">Total</span>
        <span className="text-2xl font-semibold tracking-tight tabular-nums text-ink">{formatPrice(cart.total)}</span>
      </div>
      {action && <div className="mt-6">{action}</div>}
      <p className="mt-4 text-center text-xs text-muted">Stock is confirmed when you place your order.</p>
    </section>
  )
}
