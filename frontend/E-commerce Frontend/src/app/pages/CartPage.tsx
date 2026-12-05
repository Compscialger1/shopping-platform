import { useNavigate } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { useCart } from '@/app/context/CartContext'
import { pluralize } from '@/app/utils/format'
import Button, { ButtonLink } from '@/app/components/ui/Button'
import MainContainer from '@/app/components/layout/MainContainer'
import PageHeader from '@/app/components/layout/PageHeader'
import CartList from '@/app/components/cart/CartList'
import CartSummary from '@/app/components/cart/CartSummary'
import EmptyCart from '@/app/components/cart/EmptyCart'
import ErrorState from '@/app/components/feedback/ErrorState'
import { CartItemSkeleton, Skeleton } from '@/app/components/feedback/SkeletonLoader'

export default function CartPage() {
  const { cart, status, error, refresh, pending } = useCart()
  const navigate = useNavigate()

  const items = cart?.items ?? []
  const units = items.reduce((s, i) => s + i.quantity, 0)
  const loading = (status === 'loading' || status === 'idle') && !cart

  return (
    <MainContainer>
      <PageHeader
        title="Shopping cart"
        description={loading ? 'Loading your cart…' : items.length ? `${pluralize(units, 'item')} in your cart` : undefined}
      />

      {loading ? (
        <div className="grid gap-12 lg:grid-cols-[1fr_380px]">
          <div aria-busy="true">
            {Array.from({ length: 3 }, (_, i) => (
              <CartItemSkeleton key={i} />
            ))}
          </div>
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      ) : status === 'error' && !cart ? (
        <ErrorState title="Unable to load cart" message={error ?? 'Please try again.'} onRetry={() => void refresh()} />
      ) : items.length === 0 ? (
        <EmptyCart />
      ) : (
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_380px] lg:gap-14">
          <section aria-label="Cart items">
            <CartList items={items} />
            <ButtonLink to="/shop" variant="ghost" size="sm" className="-ml-3 mt-5">
              <ArrowLeft size={16} />
              Continue shopping
            </ButtonLink>
          </section>
          <div className="lg:sticky lg:top-28">
            <CartSummary
              cart={cart!}
              action={
                <Button size="lg" className="w-full" disabled={pending.size > 0} onClick={() => navigate('/checkout')}>
                  Proceed to checkout
                </Button>
              }
            />
          </div>
        </div>
      )}
    </MainContainer>
  )
}
