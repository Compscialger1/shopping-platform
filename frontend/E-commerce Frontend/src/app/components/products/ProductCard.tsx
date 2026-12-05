import { Link, useLocation, useNavigate } from 'react-router'
import { Minus, Plus } from 'lucide-react'
import { useAuth } from '@/app/context/AuthContext'
import { useCart } from '@/app/context/CartContext'
import { useToast } from '@/app/context/ToastContext'
import { formatPrice } from '@/app/utils/format'
import { stockLevel } from '@/app/utils/stock'
import type { Product } from '@/app/api/types/api'
import Button from '@/app/components/ui/Button'
import LoadingSpinner from '@/app/components/feedback/LoadingSpinner'
import ProductImage from './ProductImage'
import StockStatus from './StockStatus'

export default function ProductCard({ product }: { product: Product }) {
  const { isAuthenticated } = useAuth()
  const { addToCart, setQuantity, quantityOf, pending } = useCart()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const href = `/product/${product.id}`
  const inCart = isAuthenticated ? quantityOf(product.id) : 0
  const soldOut = stockLevel(product.stock) === 'out'
  const busy = pending.has(product.id)
  const line = { productId: product.id, name: product.name }

  const handleAdd = () => {
    if (!isAuthenticated) {
      toast.info('Sign in to shop', 'Please sign in to add products to your cart.')
      navigate('/login', { state: { from: location.pathname + location.search } })
      return
    }
    void addToCart(product, 1)
  }

  return (
    <article className="group flex flex-col">
      <Link to={href} tabIndex={-1} aria-hidden="true" className="block overflow-hidden rounded-2xl">
        <ProductImage
          name={product.name}
          dimmed={soldOut}
          className="aspect-square"
          imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      </Link>

      <div className="mt-4 flex flex-1 flex-col">
        <h3 className="text-[15px] font-medium leading-snug text-ink">
          <Link to={href} className="line-clamp-2 transition-colors hover:text-brand-600">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 text-[15px] font-semibold tabular-nums text-ink">{formatPrice(product.price)}</p>
        <StockStatus stock={product.stock} className="mt-1.5" />

        <div className="mt-auto pt-4">
          {soldOut ? (
            <Button variant="outline" className="w-full" disabled>
              Sold out
            </Button>
          ) : inCart > 0 ? (
            <div
              role="group"
              aria-label={`Quantity of ${product.name} in cart`}
              className="flex h-11 items-center justify-between rounded-full bg-brand-50 p-1 text-brand-700"
            >
              <button
                type="button"
                onClick={() => void setQuantity(line, inCart - 1, product.stock)}
                disabled={busy}
                aria-label={inCart === 1 ? `Remove ${product.name} from cart` : 'Decrease quantity'}
                className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-white disabled:opacity-40"
              >
                <Minus size={16} strokeWidth={2.25} />
              </button>
              <span aria-live="polite" className="text-sm font-semibold tabular-nums">
                {busy ? <LoadingSpinner size={15} /> : `${inCart} in cart`}
              </span>
              <button
                type="button"
                onClick={() => void setQuantity(line, inCart + 1, product.stock)}
                disabled={busy || inCart >= product.stock}
                aria-label="Increase quantity"
                className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-white disabled:opacity-40"
              >
                <Plus size={16} strokeWidth={2.25} />
              </button>
            </div>
          ) : (
            <Button
              variant="outline"
              className="w-full hover:border-brand-500 hover:bg-brand-500 hover:text-white"
              loading={busy}
              onClick={handleAdd}
            >
              Add to cart
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}
