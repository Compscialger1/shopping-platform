import { useApiMode } from '@/app/context/ApiModeContext'
import { useCatalog } from '@/app/context/CatalogContext'
import type { Product } from '@/app/api/types/api'
import EmptyState from '@/app/components/feedback/EmptyState'
import ErrorState from '@/app/components/feedback/ErrorState'
import Button from '@/app/components/ui/Button'
import ProductGrid from './ProductGrid'

/** Renders every catalog state: loading, error, empty, no matches, or the grid. */
export default function CatalogResults({
  products,
  query,
  onClear,
  skeletonCount,
  gridClassName,
}: {
  products: Product[]
  query: string
  onClear: () => void
  skeletonCount?: number
  gridClassName?: string
}) {
  const { status, error, refresh, products: all } = useCatalog()
  const { mode, switchTo } = useApiMode()

  if (status === 'loading') return <ProductGrid products={[]} loading skeletonCount={skeletonCount} className={gridClassName} />
  if (status === 'error') {
    return <ErrorState title="Unable to load products" message={error ?? 'Please try again.'} onRetry={() => void refresh()} />
  }
  if (all.length === 0) {
    return (
      <EmptyState
        title="The catalog is empty"
        description={
          mode === 'live'
            ? 'The backend returned no products. Add products to its database, or explore the demo store to test the shop.'
            : 'No products are available right now.'
        }
        action={
          <>
            <Button variant="outline" onClick={() => void refresh()}>
              Refresh
            </Button>
            {mode === 'live' && <Button onClick={() => switchTo('demo')}>Explore the demo store</Button>}
          </>
        }
      />
    )
  }
  if (products.length === 0) {
    return (
      <EmptyState
        title="No products found"
        description={query ? `Nothing matches “${query}”. Check the spelling or try a more general name.` : 'No products match these filters.'}
        action={
          <Button variant="outline" onClick={onClear}>
            {query ? 'Clear search' : 'Clear filters'}
          </Button>
        }
      />
    )
  }
  return <ProductGrid products={products} className={gridClassName} />
}
