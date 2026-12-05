import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useCart } from '@/app/context/CartContext'
import { useCatalog } from '@/app/context/CatalogContext'
import { useToast } from '@/app/context/ToastContext'
import { ApiRequestError, getErrorMessage } from '@/app/api/core/errors'
import { formatPrice, pluralize } from '@/app/utils/format'
import { createIdempotencyKey } from '@/app/api/core/idempotency'
import { orderService } from '@/app/api/pages/orderService'
import Button, { ButtonLink } from '@/app/components/ui/Button'
import MainContainer from '@/app/components/layout/MainContainer'
import PageHeader from '@/app/components/layout/PageHeader'
import EmptyCart from '@/app/components/cart/EmptyCart'
import ErrorState from '@/app/components/feedback/ErrorState'
import { Skeleton } from '@/app/components/feedback/SkeletonLoader'
import OrderConfirmationModal from '@/app/components/orders/OrderConfirmationModal'
import OrderSummary, { type SummaryLine } from '@/app/components/orders/OrderSummary'

export default function CheckoutPage() {
  const { cart, status, error, refresh } = useCart()
  const { getProduct, refresh: refreshCatalog } = useCatalog()
  const toast = useToast()
  const navigate = useNavigate()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [placing, setPlacing] = useState(false)
  const [orderError, setOrderError] = useState<string | null>(null)
  const inFlight = useRef(false)
  // Reused across retries of the same cart so a repeated submit is not a new order.
  const idempotency = useRef<{ signature: string; key: string } | null>(null)

  const items = useMemo(() => cart?.items ?? [], [cart])
  const units = items.reduce((s, i) => s + i.quantity, 0)
  const signature = items.map((i) => `${i.productId}:${i.quantity}`).join('|')

  const lines: SummaryLine[] = items.map((i) => ({
    key: i.productId,
    productId: i.productId,
    name: i.name,
    quantity: i.quantity,
    unitPrice: i.price,
    lineTotal: i.lineTotal,
  }))

  const stockIssues = useMemo(
    () =>
      items.flatMap((item) => {
        const stock = getProduct(item.productId)?.stock
        return stock !== undefined && item.quantity > stock ? [{ item, stock }] : []
      }),
    [items, getProduct],
  )

  const placeOrder = async () => {
    if (inFlight.current) return
    inFlight.current = true
    setPlacing(true)
    setOrderError(null)

    if (!idempotency.current || idempotency.current.signature !== signature) {
      idempotency.current = { signature, key: createIdempotencyKey() }
    }
    // Snapshot names: the order response only contains product IDs.
    const names = Object.fromEntries(items.map((i) => [i.productId, i.name]))

    try {
      const order = await orderService.placeOrder(idempotency.current.key)
      idempotency.current = null
      setConfirmOpen(false)
      toast.success('Order placed successfully', `Order #${order.id} has been confirmed.`)
      // The backend clears the cart and decrements stock on success.
      void refresh({ silent: true })
      void refreshCatalog({ silent: true })
      navigate('/order-confirmation', { replace: true, state: { order, names } })
    } catch (err) {
      setConfirmOpen(false)
      if (err instanceof ApiRequestError && err.kind === 'unauthorized') return
      const message = getErrorMessage(err, 'We could not place your order. Please try again.')
      setOrderError(message)
      const raw = err instanceof ApiRequestError ? (err.rawMessage ?? '').toLowerCase() : ''
      if (raw.includes('insufficient stock')) toast.error('Insufficient stock', message)
      else if (raw === 'cart is empty') toast.error('Cart is empty', message)
      else if (err instanceof ApiRequestError && err.kind === 'conflict') toast.warning('Order conflict', message)
      else toast.error('Order failed', message)
      // Re-sync so the user sees current quantities and stock.
      if (err instanceof ApiRequestError && err.kind !== 'network') {
        void refresh({ silent: true })
        void refreshCatalog({ silent: true })
      }
    } finally {
      inFlight.current = false
      setPlacing(false)
    }
  }

  const loading = (status === 'loading' || status === 'idle') && !cart

  return (
    <MainContainer>
      <PageHeader breadcrumbs={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} title="Checkout" />

      {loading ? (
        <div className="grid gap-12 lg:grid-cols-[1fr_380px]">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      ) : status === 'error' && !cart ? (
        <ErrorState title="Unable to load cart" message={error ?? 'Please try again.'} onRetry={() => void refresh()} />
      ) : items.length === 0 ? (
        <EmptyCart />
      ) : (
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_380px] lg:gap-14">
          <div className="space-y-6">
            {orderError && (
              <div role="alert" className="rounded-2xl border border-danger/20 bg-danger-soft px-5 py-4 animate-fade-in">
                <p className="text-sm font-semibold text-danger">We couldn’t place your order</p>
                <p className="mt-1 text-sm text-[#a43636]">{orderError}</p>
              </div>
            )}
            {stockIssues.length > 0 && (
              <div role="status" className="rounded-2xl border border-warning/30 bg-warning-soft px-5 py-4">
                <p className="text-sm font-semibold text-[#8a5410]">Some quantities may not be available</p>
                <ul className="mt-1 space-y-0.5 text-sm text-[#8a5410]/90">
                  {stockIssues.map(({ item, stock }) => (
                    <li key={item.productId}>
                      {item.name}: {item.quantity} in your cart, {stock} available
                    </li>
                  ))}
                </ul>
                <ButtonLink to="/cart" variant="ghost" size="sm" className="-ml-4 mt-1 text-[#8a5410] hover:bg-transparent hover:text-[#6b400b] hover:underline">
                  Adjust quantities
                </ButtonLink>
              </div>
            )}
            <section aria-label="Order items">
              <h2 className="mb-4 text-lg font-semibold tracking-tight text-ink">Review your items</h2>
              <OrderSummary lines={lines} total={cart!.total} showTotal={false} />
            </section>
          </div>

          <aside className="rounded-2xl bg-surface p-6 sm:p-8 lg:sticky lg:top-28">
            <h2 className="text-lg font-semibold tracking-tight text-ink">Order summary</h2>
            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Items</dt>
                <dd className="font-medium text-ink">{pluralize(units, 'item')}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="font-medium tabular-nums text-ink">{formatPrice(cart!.total)}</dd>
              </div>
            </dl>
            <div className="mt-6 flex items-baseline justify-between border-t border-line-strong/70 pt-6">
              <span className="text-[15px] font-semibold text-ink">Total</span>
              <span className="text-2xl font-semibold tracking-tight tabular-nums text-ink">{formatPrice(cart!.total)}</span>
            </div>
            <Button size="lg" className="mt-6 w-full" loading={placing} onClick={() => setConfirmOpen(true)}>
              Place order
            </Button>
            <p className="mt-4 text-center text-xs leading-relaxed text-muted">Stock is checked when you confirm. Your cart is cleared once the order is placed.</p>
          </aside>
        </div>
      )}

      <OrderConfirmationModal
        open={confirmOpen}
        loading={placing}
        total={cart?.total ?? 0}
        units={units}
        onConfirm={placeOrder}
        onCancel={() => setConfirmOpen(false)}
      />
    </MainContainer>
  )
}
