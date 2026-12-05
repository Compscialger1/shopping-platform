import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ApiRequestError, getErrorMessage } from '@/app/api/core/errors'
import { cartService } from '@/app/api/pages/cartService'
import type { CartMap, CartResponse, Product } from '@/app/api/types/api'
import { useAuth } from './AuthContext'
import { useToast } from './ToastContext'

type LoadStatus = 'idle' | 'loading' | 'success' | 'error'

/** Minimal identity of a cart line, satisfied by both Product-derived and CartItem objects. */
export interface CartLine {
  productId: number
  name: string
}

interface CartApi {
  cart: CartResponse | null
  status: LoadStatus
  error: string | null
  itemCount: number
  pending: ReadonlySet<number>
  quantityOf: (productId: number) => number
  refresh: (opts?: { silent?: boolean }) => Promise<CartResponse | null>
  addToCart: (product: Product, quantity: number) => Promise<boolean>
  setQuantity: (line: CartLine, target: number, stock?: number) => Promise<boolean>
  removeFromCart: (line: CartLine) => Promise<boolean>
}

const CartContext = createContext<CartApi | null>(null)

function mapFromCart(cart: CartResponse): CartMap {
  return Object.fromEntries(cart.items.map((i) => [String(i.productId), i.quantity]))
}

function isUnauthorized(err: unknown) {
  return err instanceof ApiRequestError && err.kind === 'unauthorized'
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, user } = useAuth()
  const toast = useToast()
  const [cart, setCart] = useState<CartResponse | null>(null)
  const [quantities, setQuantities] = useState<CartMap>({})
  const [status, setStatus] = useState<LoadStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState<Set<number>>(new Set())
  const requestId = useRef(0)

  const setBusy = (id: number, busy: boolean) =>
    setPending((prev) => {
      const next = new Set(prev)
      if (busy) next.add(id)
      else next.delete(id)
      return next
    })

  const refresh = useCallback(async (opts?: { silent?: boolean }) => {
    const id = ++requestId.current
    if (!opts?.silent) setStatus('loading')
    try {
      const data = await cartService.getCart()
      const normalized: CartResponse = { items: Array.isArray(data?.items) ? data.items : [], total: data?.total ?? 0 }
      if (id === requestId.current) {
        setCart(normalized)
        setQuantities(mapFromCart(normalized))
        setError(null)
        setStatus('success')
      }
      return normalized
    } catch (err) {
      if (id === requestId.current) {
        setError(getErrorMessage(err, 'Unable to load cart.'))
        if (!opts?.silent) setStatus('error')
      }
      return null
    }
  }, [])

  // Load on sign-in; wipe user-specific state on sign-out.
  useEffect(() => {
    if (isAuthenticated) {
      void refresh()
    } else {
      requestId.current++
      setCart(null)
      setQuantities({})
      setStatus('idle')
      setError(null)
      setPending(new Set())
    }
  }, [isAuthenticated, user?.userId, refresh])

  const quantityOf = useCallback((productId: number) => quantities[String(productId)] ?? 0, [quantities])

  const addToCart = useCallback(
    async (product: Product, quantity: number) => {
      if (!Number.isInteger(quantity) || quantity <= 0) {
        toast.error('Invalid quantity', 'Quantity must be a positive number.')
        return false
      }
      const inCart = quantities[String(product.id)] ?? 0
      if (product.stock <= 0) {
        toast.error('Sold out', `${product.name} is currently unavailable.`)
        return false
      }
      if (inCart + quantity > product.stock) {
        const left = Math.max(product.stock - inCart, 0)
        toast.warning(
          'Not enough stock',
          left === 0
            ? `You already have all ${product.stock} available units of ${product.name} in your cart.`
            : `Only ${left} more of ${product.name} can be added (you have ${inCart} in your cart).`,
        )
        return false
      }
      setBusy(product.id, true)
      try {
        const map = await cartService.add({ productId: product.id, quantity })
        if (map && typeof map === 'object') setQuantities(map)
        toast.success('Added to cart', 'Product added to your cart successfully.')
        void refresh({ silent: true })
        return true
      } catch (err) {
        if (!isUnauthorized(err)) toast.error('Unable to add product', getErrorMessage(err))
        return false
      } finally {
        setBusy(product.id, false)
      }
    },
    [quantities, refresh, toast],
  )

  const removeFromCart = useCallback(
    async (line: CartLine) => {
      setBusy(line.productId, true)
      try {
        const map = await cartService.remove(line.productId)
        if (map && typeof map === 'object') setQuantities(map)
        // Reflect the removal right away, then sync totals from the server.
        setCart((prev) => (prev ? { ...prev, items: prev.items.filter((i) => i.productId !== line.productId) } : prev))
        toast.success('Item removed', 'Product removed from your cart.')
        await refresh({ silent: true })
        return true
      } catch (err) {
        if (!isUnauthorized(err)) toast.error('Unable to update your cart', getErrorMessage(err, 'Please try again.'))
        return false
      } finally {
        setBusy(line.productId, false)
      }
    },
    [refresh, toast],
  )

  /**
   * POST /cart/add increments, so increases send the difference. There is no
   * documented decrement call, so decreases remove the line and re-add the target.
   */
  const setQuantity = useCallback(
    async (line: CartLine, target: number, stock?: number) => {
      const current = quantities[String(line.productId)] ?? 0
      if (target === current) return true
      if (target <= 0) return removeFromCart(line)
      if (stock !== undefined && target > stock) {
        toast.warning('Not enough stock', `Only ${stock} of ${line.name} available.`)
        return false
      }
      setBusy(line.productId, true)
      try {
        let map: CartMap
        if (target > current) {
          map = await cartService.add({ productId: line.productId, quantity: target - current })
        } else {
          await cartService.remove(line.productId)
          map = await cartService.add({ productId: line.productId, quantity: target })
        }
        if (map && typeof map === 'object') setQuantities(map)
        toast.success('Cart updated', 'Cart updated successfully.')
        return true
      } catch (err) {
        if (!isUnauthorized(err)) toast.error('Unable to update your cart', getErrorMessage(err, 'Please try again.'))
        return false
      } finally {
        // Always re-sync with the backend so the UI never drifts from reality.
        await refresh({ silent: true })
        setBusy(line.productId, false)
      }
    },
    [quantities, refresh, removeFromCart, toast],
  )

  const itemCount = useMemo(() => Object.values(quantities).reduce((sum, q) => sum + (Number(q) || 0), 0), [quantities])

  const value = useMemo<CartApi>(
    () => ({ cart, status, error, itemCount, pending, quantityOf, refresh, addToCart, setQuantity, removeFromCart }),
    [cart, status, error, itemCount, pending, quantityOf, refresh, addToCart, setQuantity, removeFromCart],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
