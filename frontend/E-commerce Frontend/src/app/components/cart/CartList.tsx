import { useCatalog } from '@/app/context/CatalogContext'
import type { CartItem as CartItemType } from '@/app/api/types/api'
import CartItem from './CartItem'

export default function CartList({ items }: { items: CartItemType[] }) {
  const { getProduct } = useCatalog()
  return (
    <div>
      <div className="hidden border-b border-line pb-3 text-xs font-medium uppercase tracking-[0.08em] text-muted sm:grid sm:grid-cols-[112px_1fr_150px_120px] sm:gap-x-6">
        <span className="col-span-2">Product</span>
        <span className="text-center">Quantity</span>
        <span className="text-right">Total</span>
      </div>
      <ul>
        {items.map((item) => (
          <CartItem key={item.productId} item={item} stock={getProduct(item.productId)?.stock} />
        ))}
      </ul>
    </div>
  )
}
