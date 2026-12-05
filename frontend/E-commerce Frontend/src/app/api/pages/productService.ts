import { apiRequest } from '@/app/api/core/apiClient'
import type { Product } from '@/app/api/types/api'

export const productService = {
  getCatalog: () => apiRequest<Product[]>('/catalog'),
}
