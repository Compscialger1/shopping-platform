import type { Product } from '@/app/api/types/api'

/** Sample catalog for the demo store. Same shape as GET /catalog: id, name, price, stock. */
export const DEMO_PRODUCTS: Product[] = [
  { id: 1, name: 'Aurora 14 Laptop', price: 1299.0, stock: 8 },
  { id: 2, name: 'Studio Wireless Headphones', price: 249.99, stock: 15 },
  { id: 3, name: 'Pulse Smartwatch', price: 199.0, stock: 3 },
  { id: 4, name: 'Nova X Smartphone', price: 899.0, stock: 12 },
  { id: 5, name: 'Air Buds Pro', price: 179.0, stock: 30 },
  { id: 6, name: 'Slate 11 Tablet', price: 549.0, stock: 9 },
  { id: 7, name: 'Vista 27" 4K Monitor', price: 449.0, stock: 6 },
  { id: 8, name: 'Keys K2 Mechanical Keyboard', price: 129.0, stock: 0 },
  { id: 9, name: 'Glide Wireless Mouse', price: 59.9, stock: 24 },
  { id: 10, name: 'Echo Mini Speaker', price: 79.0, stock: 4 },
  { id: 11, name: 'Lumen Mirrorless Camera', price: 1099.0, stock: 2 },
  { id: 12, name: 'Commuter Backpack', price: 89.0, stock: 18 },
]

export const DEMO_USERS = [
  { userId: 1, username: 'alice', password: 'alice123' },
  { userId: 2, username: 'bob', password: 'bob123' },
]

export const DEMO_CREDENTIALS = { username: 'alice', password: 'alice123' }
