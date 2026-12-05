import { Link } from 'react-router'
import { useCart } from '@/app/context/CartContext'
import { formatPrice } from '@/app/utils/format'
import type { CartItem as CartItemType } from '@/app/api/types/api'
import ProductImage from '@/app/components/products/ProductImage'
import QuantitySelector from '@/app/components/products/QuantitySelector'

export default function CartItem({ item, stock }: { item: CartItemType; stock?: number }) {
  const { setQuantity, removeFromCart, pending } = useCart()
  const busy = pending.has(item.productId)
  const overStock = stock !== undefined && item.quantity > stock
  const href = `/product/${item.productId}`

  return (
    <li
      className={`grid grid-cols-[88px_1fr] gap-x-4 gap-y-4 border-b border-line py-6 transition-opacity sm:grid-cols-[112px_1fr_150px_120px] sm:items-center sm:gap-x-6 ${
        busy ? 'opacity-60' : ''
      }`}
    >
      <Link to={href} tabIndex={-1} aria-hidden="true" className="row-span-2 sm:row-span-1">
        <ProductImage name={item.name} className="aspect-square rounded-xl" />
      </Link>

      <div className="min-w-0">
        <Link to={href} className="line-clamp-2 text-[15px] font-medium text-ink transition-colors hover:text-brand-600">
          {item.name}
        </Link>
        <p className="mt-1 text-sm text-muted">{formatPrice(item.price)} each</p>
        {overStock && <p className="mt-1 text-[13px] font-medium text-[#b26c12]">Only {stock} available right now</p>}
        <button
          type="button"
          onClick={() => void removeFromCart(item)}
          disabled={busy}
          className="mt-2 text-[13px] font-medium text-muted underline-offset-4 transition-colors hover:text-danger hover:underline disabled:opacity-50"
        >
          Remove
        </button>
      </div>

      <div className="flex items-center justify-between gap-3 sm:contents">
        <div className="sm:flex sm:justify-center">
          <QuantitySelector
            size="sm"
            value={item.quantity}
            min={1}
            max={stock !== undefined ? Math.max(stock, item.quantity) : Infinity}
            disabled={busy}
            onChange={(next) => void setQuantity(item, next, stock)}
            label={`Quantity for ${item.name}`}
          />
        </div>
        <p className="text-right text-[15px] font-semibold tabular-nums text-ink">{formatPrice(item.lineTotal)}</p>
      </div>
    </li>
  )
}
