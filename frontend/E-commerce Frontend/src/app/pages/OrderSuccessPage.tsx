import { Navigate, useLocation } from 'react-router'
import { Check } from 'lucide-react'
import { useCatalog } from '@/app/context/CatalogContext'
import { formatDate, formatOrderRef, formatPrice } from '@/app/utils/format'
import type { OrderResponse } from '@/app/api/types/api'
import { ButtonLink } from '@/app/components/ui/Button'
import MainContainer from '@/app/components/layout/MainContainer'
import OrderSummary from '@/app/components/orders/OrderSummary'

interface SuccessState {
  order: OrderResponse
  names: Record<number, string>
}

export default function OrderSuccessPage() {
  const location = useLocation()
  const { getProduct } = useCatalog()
  const state = location.state as SuccessState | null
  if (!state?.order) return <Navigate to="/orders" replace />

  const { order, names } = state
  const lines = (order.items ?? []).map((i) => ({
    key: i.id,
    productId: i.productId,
    name: names[i.productId] ?? getProduct(i.productId)?.name ?? `Product #${i.productId}`,
    quantity: i.quantity,
    unitPrice: i.priceAtPurchase,
    lineTotal: i.priceAtPurchase * i.quantity,
  }))

  const facts = [
    { label: 'Order number', value: formatOrderRef(order.id) },
    { label: 'Order date', value: formatDate(order.createdAt) },
    { label: 'Total amount', value: formatPrice(order.total) },
  ]

  return (
    <MainContainer className="max-w-3xl pt-14 sm:pt-20">
      <div className="flex flex-col items-center text-center animate-rise">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-success text-white">
          <Check size={32} strokeWidth={2.5} />
        </span>
        <h1 className="mt-6 text-3xl font-semibold tracking-[-0.025em] text-ink sm:text-4xl">Order placed successfully!</h1>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted">
          Thank you for your order. Here's your summary — it's also saved in your order history.
        </p>
      </div>

      <div className="mt-12 overflow-hidden rounded-2xl border border-line">
        <dl className="grid divide-y divide-line border-b border-line bg-surface sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {facts.map((f) => (
            <div key={f.label} className="px-6 py-5">
              <dt className="text-[13px] text-muted">{f.label}</dt>
              <dd className="mt-1 text-[15px] font-semibold text-ink">{f.value}</dd>
            </div>
          ))}
        </dl>
        <div className="px-6 pb-6 pt-5">
          <h2 className="mb-2 text-base font-semibold text-ink">Ordered products</h2>
          <OrderSummary lines={lines} total={order.total} />
        </div>
      </div>

      <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
        <ButtonLink to="/orders" state={{ highlightId: order.id }} size="lg">
          View order history
        </ButtonLink>
        <ButtonLink to="/shop" variant="outline" size="lg">
          Return to shopping
        </ButtonLink>
      </div>
    </MainContainer>
  )
}
