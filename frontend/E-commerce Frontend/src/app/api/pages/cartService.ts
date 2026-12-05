import { apiRequest } from '@/app/api/core/apiClient'
import type { AddCartItemRequest, CartMap, CartResponse } from '@/app/api/types/api'

export const cartService = {
  getCart: () => apiRequest<CartResponse>('/cart', { auth: true }),
  /** Increments the product's quantity by `quantity` (does not replace it). */
  add: (request: AddCartItemRequest) => apiRequest<CartMap>('/cart/add', { method: 'POST', body: request, auth: true }),
  remove: (productId: number) => apiRequest<CartMap>(`/cart/remove/${productId}`, { method: 'DELETE', auth: true }),
}
