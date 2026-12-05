import { formatPrice } from '@/app/utils/format'
import ProductImage from '@/app/components/products/ProductImage'

export interface SummaryLine {
  key: string | number
  productId: number
  name: string
  quantity: number
  unitPrice: number
  lineTotal: number
}

/** Line-by-line breakdown used by checkout and the order confirmation. */
export default function OrderSummary({ lines, total, showTotal = true }: { lines: SummaryLine[]; total: number; showTotal?: boolean }) {
  return (
    <div>
      <div className="hidden grid-cols-[1fr_70px_110px_110px] gap-4 border-b border-line pb-3 text-xs font-medium uppercase tracking-[0.08em] text-muted sm:grid">
        <span>Product</span>
        <span className="text-center">Qty</span>
        <span className="text-right">Unit price</span>
        <span className="text-right">Line total</span>
      </div>
      <ul className="divide-y divide-line">
        {lines.map((l) => (
          <li key={l.key} className="grid grid-cols-[1fr_auto] items-center gap-x-4 py-4 sm:grid-cols-[1fr_70px_110px_110px]">
            <div className="flex min-w-0 items-center gap-4">
              <ProductImage name={l.name} className="h-14 w-14 shrink-0 rounded-lg" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">{l.name}</p>
                <p className="mt-0.5 text-xs text-muted sm:hidden">
                  {l.quantity} × {formatPrice(l.unitPrice)}
                </p>
              </div>
            </div>
            <span className="hidden text-center text-sm tabular-nums text-ink sm:block">{l.quantity}</span>
            <span className="hidden text-right text-sm tabular-nums text-muted sm:block">{formatPrice(l.unitPrice)}</span>
            <span className="text-right text-sm font-semibold tabular-nums text-ink">{formatPrice(l.lineTotal)}</span>
          </li>
        ))}
      </ul>
      {showTotal && (
        <div className="flex items-baseline justify-between border-t border-line pt-5">
          <span className="text-[15px] font-semibold text-ink">Order total</span>
          <span className="text-2xl font-semibold tracking-tight tabular-nums text-ink">{formatPrice(total)}</span>
        </div>
      )}
    </div>
  )
}
