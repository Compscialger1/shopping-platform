import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getErrorMessage } from '@/app/api/core/errors'
import { productService } from '@/app/api/pages/productService'
import type { Product } from '@/app/api/types/api'

type LoadStatus = 'loading' | 'success' | 'error'

interface CatalogApi {
  products: Product[]
  status: LoadStatus
  error: string | null
  refresh: (opts?: { silent?: boolean }) => Promise<void>
  getProduct: (id: number) => Product | undefined
}

const CatalogContext = createContext<CatalogApi | null>(null)

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([])
  const [status, setStatus] = useState<LoadStatus>('loading')
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async (opts?: { silent?: boolean }) => {
    if (!opts?.silent) setStatus('loading')
    try {
      const data = await productService.getCatalog()
      setProducts(Array.isArray(data) ? data : [])
      setError(null)
      setStatus('success')
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load products.'))
      if (!opts?.silent) setStatus('error')
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const value = useMemo<CatalogApi>(
    () => ({ products, status, error, refresh, getProduct: (id) => products.find((p) => p.id === id) }),
    [products, status, error, refresh],
  )

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export function useCatalog() {
  const ctx = useContext(CatalogContext)
  if (!ctx) throw new Error('useCatalog must be used within CatalogProvider')
  return ctx
}
