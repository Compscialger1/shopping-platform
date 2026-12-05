export interface NavItem {
  to: string
  label: string
  requiresAuth: boolean
  end?: boolean
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Home', requiresAuth: false, end: true },
  { to: '/shop', label: 'Shop', requiresAuth: false },
  { to: '/cart', label: 'My Cart', requiresAuth: true },
  { to: '/orders', label: 'My Orders', requiresAuth: true },
]
