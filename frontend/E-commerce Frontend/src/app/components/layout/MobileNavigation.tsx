import { useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { useAuth } from '@/app/context/AuthContext'
import { useCart } from '@/app/context/CartContext'
import UserAvatar from '@/app/components/user/UserAvatar'
import { buttonClasses } from '@/app/components/ui/Button'
import { NAV_ITEMS } from './navItems'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex h-12 items-center justify-between rounded-xl px-3 text-base font-medium transition-colors ${
    isActive ? 'bg-brand-50 text-brand-700' : 'text-ink hover:bg-surface'
  }`

export default function MobileNavigation({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { isAuthenticated, user, logout } = useAuth()
  const { itemCount } = useCart()
  const location = useLocation()
  const items = NAV_ITEMS.filter((i) => !i.requiresAuth || isAuthenticated)

  // Close whenever the route changes.
  useEffect(() => {
    onClose()
  }, [location.pathname, onClose])

  if (!open) return null

  return (
    <div id="mobile-nav" className="border-t border-line bg-white md:hidden animate-fade-in">
      <nav aria-label="Mobile" className="mx-auto max-w-[1280px] px-4 pb-6 pt-3 sm:px-6">
        {isAuthenticated && user && (
          <div className="mb-3 flex items-center gap-3 border-b border-line px-3 pb-4 pt-2">
            <UserAvatar name={user.username} size="md" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">{user.username}</p>
              <p className="text-xs text-muted">Customer ID {user.userId}</p>
            </div>
          </div>
        )}
        <ul className="space-y-0.5">
          {items.map((item) => (
            <li key={item.to}>
              <NavLink to={item.to} end={item.end} className={linkClass}>
                {item.label}
                {item.to === '/cart' && itemCount > 0 && (
                  <span className="rounded-full bg-brand-500 px-2 py-0.5 text-xs font-semibold text-white">{itemCount}</span>
                )}
              </NavLink>
            </li>
          ))}
          {isAuthenticated && (
            <li>
              <NavLink to="/profile" className={linkClass}>
                My Account
              </NavLink>
            </li>
          )}
        </ul>
        <div className="mt-4 border-t border-line pt-4">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={logout}
              className="flex h-12 w-full items-center rounded-xl px-3 text-base font-medium text-danger transition-colors hover:bg-danger-soft"
            >
              Log out
            </button>
          ) : (
            <div className="grid gap-3">
              <Link to="/login" className={buttonClasses('primary', 'lg', 'w-full')}>
                Sign in
              </Link>
              <Link to="/signup" className={buttonClasses('outline', 'lg', 'w-full')}>
                Create account
              </Link>
            </div>
          )}
        </div>
      </nav>
    </div>
  )
}
