import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router'
import { ApiRequestError, getErrorMessage } from '@/app/api/core/errors'
import { formatDate, formatPrice, parseApiDate, pluralize } from '@/app/utils/format'
import { orderService } from '@/app/api/pages/orderService'
import type { OrderHistoryResponse } from '@/app/api/types/api'
import Button, { ButtonLink } from '@/app/components/ui/Button'
import MainContainer from '@/app/components/layout/MainContainer'
import PageHeader from '@/app/components/layout/PageHeader'
import EmptyState from '@/app/components/feedback/EmptyState'
import ErrorState from '@/app/components/feedback/ErrorState'
import { OrderCardSkeleton, Skeleton } from '@/app/components/feedback/SkeletonLoader'
import OrderCard from '@/app/components/orders/OrderCard'
import { namesFromStock } from '@/app/components/orders/orderItems'
import ProductImage from '@/app/components/products/ProductImage'
import StockStatus from '@/app/components/products/StockStatus'

type Status = 'loading' | 'success' | 'error'

export default function OrdersPage() {
  const location = useLocation()
  const highlightId = (location.state as { highlightId?: number } | null)?.highlightId
  const [data, setData] = useState<OrderHistoryResponse | null>(null)
  const [status, setStatus] = useState<Status>('loading')
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(async (silent = false) => {
    if (!silent) setStatus('loading')
    try {
      const res = await orderService.getHistory()
      setData({ orders: Array.isArray(res?.orders) ? res.orders : [], stock: Array.isArray(res?.stock) ? res.stock : [] })
      setError(null)
      setStatus('success')
    } catch (err) {
      if (err instanceof ApiRequestError && err.kind === 'unauthorized') return
      setError(getErrorMessage(err, 'Unable to load your orders.'))
      if (!silent) setStatus('error')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const orders = useMemo(
    () =>
      [...(data?.orders ?? [])].sort((a, b) => {
        const da = parseApiDate(a.createdAt)?.getTime() ?? 0
        const db = parseApiDate(b.createdAt)?.getTime() ?? 0
        return db - da || b.orderId - a.orderId
      }),
    [data],
  )
  const names = useMemo(() => namesFromStock(data?.stock ?? []), [data])
  const totalSpent = orders.reduce((s, o) => s + (Number(o.total) || 0), 0)

  const stats = [
    { label: 'Total orders', value: String(orders.length) },
    { label: 'Total spent', value: formatPrice(totalSpent) },
    { label: 'Last order', value: orders[0] ? formatDate(orders[0].createdAt, false) : '—' },
  ]

  return (
    <MainContainer>
      <PageHeader
        title="My Orders"
        description={
          status === 'success' ? `${pluralize(orders.length, 'order')} placed with your account.` : 'Everything you have ordered, in one place.'
        }
        actions={
          status !== 'loading' && (
            <Button
              variant="outline"
              size="sm"
              loading={refreshing}
              onClick={async () => {
                setRefreshing(true)
                await load(status === 'success')
                setRefreshing(false)
              }}
            >
              Refresh
            </Button>
          )
        }
      />

      {status === 'loading' ? (
        <div aria-busy="true">
          <Skeleton className="mb-10 h-24 rounded-2xl" />
          {[0, 1, 2].map((i) => (
            <OrderCardSkeleton key={i} />
          ))}
        </div>
      ) : status === 'error' ? (
        <ErrorState title="Unable to load your orders" message={error ?? 'Please try again.'} onRetry={() => void load()} />
      ) : orders.length === 0 ? (
        <div className="rounded-2xl bg-surface">
          <EmptyState
            title="You haven't placed any orders yet."
            description="When you place an order, it will appear here with all of its details."
            action={
              <ButtonLink to="/shop" size="lg">
                Start Shopping
              </ButtonLink>
            }
          />
        </div>
      ) : (
        <>
          <dl className="mb-10 grid divide-y divide-line rounded-2xl bg-surface sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {stats.map((s) => (
              <div key={s.label} className="px-6 py-5">
                <dt className="text-[13px] text-muted">{s.label}</dt>
                <dd className="mt-1 text-2xl font-semibold tracking-tight tabular-nums text-ink">{s.value}</dd>
              </div>
            ))}
          </dl>
          <ul className="space-y-3">
            {orders.map((o) => (
              <OrderCard key={o.orderId} order={o} names={names} highlight={o.orderId === highlightId} defaultOpen={o.orderId === highlightId} />
            ))}
          </ul>
        </>
      )}

      {status === 'success' && data && data.stock.length > 0 && (
        <section aria-labelledby="availability" className="mt-20">
          <h2 id="availability" className="text-2xl font-semibold tracking-[-0.02em] text-ink">
            Current availability
          </h2>
          <p className="mt-1.5 text-[15px] text-muted">Today's stock levels — not the stock at the time of your purchases.</p>
          <ul className="mt-6 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {data.stock.map((s) => (
              <li key={s.productId} className="flex items-center gap-4 border-b border-line py-3">
                <ProductImage name={s.name} className="h-12 w-12 shrink-0 rounded-lg" />
                <p className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{s.name}</p>
                <StockStatus stock={s.stock} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </MainContainer>
  )
}
