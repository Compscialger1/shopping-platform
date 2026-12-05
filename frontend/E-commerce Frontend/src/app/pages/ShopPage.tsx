import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { X } from 'lucide-react'
import { useCatalog } from '@/app/context/CatalogContext'
import { pluralize } from '@/app/utils/format'
import { filterByName } from '@/app/utils/search'
import { stockLevel } from '@/app/utils/stock'
import MainContainer from '@/app/components/layout/MainContainer'
import PageHeader from '@/app/components/layout/PageHeader'
import CatalogResults from '@/app/components/products/CatalogResults'

type Availability = 'all' | 'available' | 'low'
type Sort = 'featured' | 'price-asc' | 'price-desc' | 'name'

const FILTERS: { id: Availability; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'available', label: 'In stock' },
  { id: 'low', label: 'Low stock' },
]

export default function ShopPage() {
  const { products, status } = useCatalog()
  const [params, setParams] = useSearchParams()
  const query = (params.get('q') ?? '').trim()
  const [availability, setAvailability] = useState<Availability>('all')
  const [sort, setSort] = useState<Sort>('featured')

  const visible = useMemo(() => {
    let list = filterByName(products, query)
    if (availability === 'available') list = list.filter((p) => p.stock > 0)
    if (availability === 'low') list = list.filter((p) => stockLevel(p.stock) === 'low')
    const sorted = [...list]
    if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price)
    if (sort === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name))
    return sorted
  }, [products, query, availability, sort])

  const clearSearch = () => setParams({}, { replace: true })
  const clearAll = () => {
    clearSearch()
    setAvailability('all')
  }

  return (
    <MainContainer>
      <PageHeader
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Shop' }]}
        title={query ? `Results for “${query}”` : 'All products'}
        description={
          status === 'success'
            ? `${pluralize(visible.length, 'product')}${visible.length !== products.length ? ` of ${products.length}` : ''}`
            : status === 'loading'
              ? 'Loading the catalog…'
              : undefined
        }
        actions={
          query && (
            <button
              type="button"
              onClick={clearSearch}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-surface px-4 text-[13px] font-medium text-ink transition-colors hover:bg-line"
            >
              Clear search
              <X size={14} />
            </button>
          )
        }
      />

      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-y border-line py-4">
        <div role="radiogroup" aria-label="Availability" className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="radio"
              aria-checked={availability === f.id}
              onClick={() => setAvailability(f.id)}
              className={`h-9 rounded-full border px-4 text-[13px] font-medium transition-colors ${
                availability === f.id ? 'border-brand-500 bg-brand-500 text-white' : 'border-line-strong text-ink hover:border-ink'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="sort" className="text-[13px] text-muted">
            Sort by
          </label>
          <select
            id="sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="h-9 rounded-full border border-line-strong bg-white px-3 text-[13px] font-medium text-ink outline-none transition-colors hover:border-ink focus:border-brand-500"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>
      </div>

      <CatalogResults products={visible} query={query} onClear={clearAll} skeletonCount={12} />
    </MainContainer>
  )
}
