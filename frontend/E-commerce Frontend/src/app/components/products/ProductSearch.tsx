import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { ArrowRight, Search, X } from 'lucide-react'
import { useCatalog } from '@/app/context/CatalogContext'
import { formatPrice } from '@/app/utils/format'
import { filterByName } from '@/app/utils/search'
import { STOCK_TONE, stockLabel, stockLevel } from '@/app/utils/stock'
import ProductImage from './ProductImage'

const MAX_SUGGESTIONS = 6

function Highlight({ text, query }: { text: string; query: string }) {
  const index = text.toLowerCase().indexOf(query.toLowerCase())
  if (!query || index < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, index)}
      <span className="font-semibold text-ink">{text.slice(index, index + query.length)}</span>
      {text.slice(index + query.length)}
    </>
  )
}

/**
 * Header search over the catalog already loaded from GET /catalog (no search
 * endpoint exists). On /shop it filters the grid live through the ?q= param;
 * elsewhere it shows instant suggestions.
 */
export default function ProductSearch({ className = '' }: { className?: string }) {
  const { products, status } = useCatalog()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const [value, setValue] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const rootRef = useRef<HTMLFormElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = useId()

  const onShop = location.pathname === '/shop'
  const urlQuery = onShop ? (params.get('q') ?? '') : ''

  // Mirror the URL query on /shop; reset elsewhere.
  useEffect(() => {
    setValue(urlQuery)
    setOpen(false)
    setActive(-1)
  }, [location.pathname, urlQuery])

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  const query = value.trim()
  const matches = useMemo(() => (query ? filterByName(products, query) : []), [products, query])
  const suggestions = matches.slice(0, MAX_SUGGESTIONS)
  const showPanel = open && !onShop && query.length > 0

  const goToResults = () => {
    navigate(query ? `/shop?q=${encodeURIComponent(query)}` : '/shop')
    setOpen(false)
    inputRef.current?.blur()
  }

  const openProduct = (id: number) => {
    navigate(`/product/${id}`)
    setOpen(false)
    inputRef.current?.blur()
  }

  const handleChange = (next: string) => {
    setValue(next)
    setActive(-1)
    if (onShop) navigate(next ? `/shop?q=${encodeURIComponent(next)}` : '/shop', { replace: true })
    else setOpen(true)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      if (showPanel) setOpen(false)
      else if (value) handleChange('')
      return
    }
    if (!showPanel || suggestions.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => (a + 1) % suggestions.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => (a <= 0 ? suggestions.length - 1 : a - 1))
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault()
      openProduct(suggestions[active].id)
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    goToResults()
  }

  return (
    <form ref={rootRef} role="search" onSubmit={handleSubmit} className={`relative ${className}`}>
      <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder="Search products"
        aria-label="Search products"
        role="combobox"
        aria-expanded={showPanel}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showPanel && active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        className="h-11 w-full rounded-full border border-transparent bg-surface pl-11 pr-10 text-sm text-ink outline-none transition-[background-color,border-color,box-shadow] duration-150 placeholder:text-muted hover:border-line focus:border-brand-500 focus:bg-white focus:shadow-[0_0_0_4px_rgb(112_71_215/0.1)] [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            handleChange('')
            inputRef.current?.focus()
          }}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:bg-line hover:text-ink"
        >
          <X size={15} />
        </button>
      )}

      {showPanel && (
        <div className="absolute inset-x-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-line bg-white shadow-pop animate-scale-in">
          {status === 'loading' ? (
            <p className="px-4 py-5 text-sm text-muted">Loading products…</p>
          ) : status === 'error' ? (
            <p className="px-4 py-5 text-sm text-muted">Search is unavailable because the catalog couldn't be loaded.</p>
          ) : suggestions.length === 0 ? (
            <div className="px-4 py-5">
              <p className="text-sm font-medium text-ink">No products found</p>
              <p className="mt-0.5 text-sm text-muted">Nothing matches “{query}”. Try a different name.</p>
            </div>
          ) : (
            <>
              <ul id={listId} role="listbox" aria-label="Product suggestions" className="py-2">
                {suggestions.map((p, i) => (
                  <li key={p.id} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                    <button
                      type="button"
                      tabIndex={-1}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => openProduct(p.id)}
                      className={`flex w-full items-center gap-3 px-3 py-2 text-left transition-colors ${i === active ? 'bg-surface' : ''}`}
                    >
                      <ProductImage name={p.name} className="h-12 w-12 shrink-0 rounded-lg" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm text-ink/80">
                          <Highlight text={p.name} query={query} />
                        </span>
                        <span className={`text-xs ${STOCK_TONE[stockLevel(p.stock)]}`}>{stockLabel(p.stock)}</span>
                      </span>
                      <span className="text-sm font-semibold tabular-nums text-ink">{formatPrice(p.price)}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={goToResults}
                className="flex w-full items-center justify-between border-t border-line px-4 py-3 text-sm font-medium text-brand-600 transition-colors hover:bg-brand-50"
              >
                See all {matches.length} {matches.length === 1 ? 'result' : 'results'}
                <ArrowRight size={16} />
              </button>
            </>
          )}
        </div>
      )}
    </form>
  )
}
