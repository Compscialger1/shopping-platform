import type { Product } from '@/app/api/types/api'
import { ProductCardSkeleton } from '@/app/components/feedback/SkeletonLoader'
import ProductCard from './ProductCard'

const gridClass = 'grid grid-cols-1 gap-x-5 gap-y-10 min-[400px]:grid-cols-2 sm:gap-x-6 min-[860px]:grid-cols-3 xl:grid-cols-4'

export default function ProductGrid({
  products,
  loading,
  skeletonCount = 8,
  className = '',
}: {
  products: Product[]
  loading?: boolean
  skeletonCount?: number
  className?: string
}) {
  if (loading) {
    return (
      <div className={`${gridClass} ${className}`} aria-busy="true" aria-label="Loading products">
        {Array.from({ length: skeletonCount }, (_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    )
  }
  return (
    <div className={`${gridClass} ${className}`}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  )
}
