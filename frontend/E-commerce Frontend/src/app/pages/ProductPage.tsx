import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { useAuth } from '@/app/context/AuthContext'
import { useCart } from '@/app/context/CartContext'
import { useCatalog } from '@/app/context/CatalogContext'
import { useToast } from '@/app/context/ToastContext'
import { formatPrice } from '@/app/utils/format'
import { stockLevel } from '@/app/utils/stock'
import Button, { ButtonLink } from '@/app/components/ui/Button'
import Breadcrumbs from '@/app/components/layout/Breadcrumbs'
import MainContainer from '@/app/components/layout/MainContainer'
import SectionHeading from '@/app/components/layout/SectionHeading'
import EmptyState from '@/app/components/feedback/EmptyState'
import ErrorState from '@/app/components/feedback/ErrorState'
import { Skeleton } from '@/app/components/feedback/SkeletonLoader'
import ProductGrid from '@/app/components/products/ProductGrid'
import ProductImage from '@/app/components/products/ProductImage'
import QuantitySelector from '@/app/components/products/QuantitySelector'
import StockStatus from '@/app/components/products/StockStatus'

/** Product detail built from the GET /catalog entry; the API has no per-product endpoint. */
export default function ProductPage() {
  const { productId } = useParams()
  const { products, status, error, refresh, getProduct } = useCatalog()
  const { isAuthenticated } = useAuth()
  const { addToCart, quantityOf, pending } = useCart()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [qty, setQty] = useState(1)

  const product = getProduct(Number(productId))
  const inCart = product && isAuthenticated ? quantityOf(product.id) : 0
  const remaining = product ? Math.max(product.stock - inCart, 0) : 0

  useEffect(() => {
    setQty((q) => Math.min(Math.max(q, 1), Math.max(remaining, 1)))
  }, [remaining])

  useEffect(() => setQty(1), [productId])

  const others = useMemo(() => products.filter((p) => p.id !== product?.id && p.stock > 0).slice(0, 4), [products, product?.id])

  if (status === 'loading') {
    return (
      <MainContainer className="pt-8">
        <Skeleton className="h-4 w-48" />
        <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <Skeleton className="aspect-square rounded-3xl" />
          <div className="space-y-4 lg:pt-6">
            <Skeleton className="h-9 w-3/4" />
            <Skeleton className="h-7 w-32" />
            <Skeleton className="h-4 w-40" />
            <Skeleton className="mt-10 h-[52px] w-full rounded-full" />
          </div>
        </div>
      </MainContainer>
    )
  }
  if (status === 'error') {
    return <ErrorState title="Unable to load this product" message={error ?? 'Please try again.'} onRetry={() => void refresh()} />
  }
  if (!product) {
    return (
      <EmptyState
        title="Product not found"
        description="This product isn't in the catalog. It may have been removed."
        action={<ButtonLink to="/shop">Back to shop</ButtonLink>}
      />
    )
  }

  const level = stockLevel(product.stock)
  const busy = pending.has(product.id)

  const handleAdd = async () => {
    if (!isAuthenticated) {
      toast.info('Sign in to shop', 'Please sign in to add products to your cart.')
      navigate('/login', { state: { from: location.pathname } })
      return
    }
    if (await addToCart(product, qty)) setQty(1)
  }

  return (
    <MainContainer className="pt-8">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Shop', to: '/shop' }, { label: product.name }]} />

      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <ProductImage name={product.name} dimmed={level === 'out'} eager className="aspect-square rounded-3xl" />

        <div className="lg:pt-6">
          <h1 className="text-3xl font-semibold leading-tight tracking-[-0.025em] text-ink sm:text-4xl">{product.name}</h1>
          <p className="mt-4 text-2xl font-semibold tabular-nums text-ink">{formatPrice(product.price)}</p>
          <StockStatus stock={product.stock} className="mt-3 text-sm" />

          <div className="mt-8 border-t border-line pt-8">
            {level === 'out' ? (
              <Button size="lg" variant="outline" className="w-full" disabled>
                Sold out
              </Button>
            ) : remaining === 0 ? (
              <div className="rounded-2xl bg-surface p-5">
                <p className="text-sm text-ink">All {product.stock} available units are already in your cart.</p>
                <ButtonLink to="/cart" className="mt-4">
                  Go to cart
                </ButtonLink>
              </div>
            ) : (
              <>
                <p className="mb-3 text-sm font-medium text-ink">Quantity</p>
                <div className="flex flex-wrap gap-3">
                  <QuantitySelector
                    size="lg"
                    value={qty}
                    onChange={setQty}
                    max={isAuthenticated ? remaining : product.stock}
                    disabled={busy}
                    label={`Quantity for ${product.name}`}
                  />
                  <Button size="lg" className="min-w-[200px] flex-1" loading={busy} onClick={handleAdd}>
                    Add to cart
                  </Button>
                </div>
              </>
            )}
            {inCart > 0 && remaining > 0 && (
              <p className="mt-4 text-sm text-muted">
                You have {inCart} in your cart.{' '}
                <Link to="/cart" className="font-medium text-brand-600 hover:text-brand-800">
                  View cart
                </Link>
              </p>
            )}
          </div>

          <dl className="mt-10 divide-y divide-line border-y border-line text-sm">
            <div className="flex justify-between py-4">
              <dt className="text-muted">Product ID</dt>
              <dd className="font-medium text-ink">{product.id}</dd>
            </div>
            <div className="flex justify-between py-4">
              <dt className="text-muted">Availability</dt>
              <dd className="font-medium text-ink">{product.stock > 0 ? `${product.stock} units in stock` : 'Currently unavailable'}</dd>
            </div>
            <div className="flex justify-between py-4">
              <dt className="text-muted">Stock check</dt>
              <dd className="font-medium text-ink">Confirmed when you order</dd>
            </div>
          </dl>
        </div>
      </div>

      {others.length > 0 && (
        <section className="mt-24">
          <SectionHeading title="You may also like" link={{ to: '/shop', label: 'View all' }} />
          <ProductGrid products={others} />
        </section>
      )}
    </MainContainer>
  )
}
