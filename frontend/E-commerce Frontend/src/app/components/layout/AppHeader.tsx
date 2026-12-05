import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router'
import { Menu, ShoppingBag, UserRound, X } from 'lucide-react'
import { useAuth } from '@/app/context/AuthContext'
import { useCart } from '@/app/context/CartContext'
import ProductSearch from '@/app/components/products/ProductSearch'
import UserDropdown from '@/app/components/user/UserDropdown'
import BrandLogo from './BrandLogo'
import HorizontalNavigation from './HorizontalNavigation'
import MainContainer from './MainContainer'
import MobileNavigation from './MobileNavigation'

function CartButton() {
  const { itemCount } = useCart()
  const [bump, setBump] = useState(false)

  useEffect(() => {
    if (itemCount === 0) return
    setBump(true)
    const t = setTimeout(() => setBump(false), 250)
    return () => clearTimeout(t)
  }, [itemCount])

  return (
    <NavLink
      to="/cart"
      aria-label={`Cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
      className={({ isActive }) =>
        `relative flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-surface ${isActive ? 'text-brand-600' : 'text-ink'}`
      }
    >
      <ShoppingBag size={21} strokeWidth={1.75} />
      {itemCount > 0 && (
        <span
          className={`absolute right-0 top-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-white ring-2 ring-white transition-transform duration-200 ${
            bump ? 'scale-125' : 'scale-100'
          }`}
        >
          {itemCount > 99 ? '99+' : itemCount}
        </span>
      )}
    </NavLink>
  )
}

function AccountControl() {
  const { isAuthenticated, status } = useAuth()
  if (isAuthenticated) return <UserDropdown />
  if (status === 'checking') return <span className="skeleton h-8 w-8 rounded-full" />
  return (
    <Link
      to="/login"
      className="flex h-10 items-center gap-2 rounded-full px-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface sm:px-3"
    >
      <UserRound size={20} strokeWidth={1.75} />
      <span className="hidden sm:inline">Sign in</span>
    </Link>
  )
}

export default function AppHeader() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const closeMobile = useCallback(() => setMobileOpen(false), [])

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur-md supports-[backdrop-filter]:bg-white/85">
      <MainContainer>
        <div className="flex h-16 items-center gap-3 md:h-[72px] md:gap-5 lg:gap-8">
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            className="-ml-2 flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface md:hidden"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <BrandLogo />

          <HorizontalNavigation />

          <ProductSearch className="hidden min-w-0 flex-1 md:ml-auto md:block md:max-w-xs lg:max-w-sm xl:max-w-md" />

          <div className="ml-auto flex shrink-0 items-center gap-1 md:ml-0">
            <AccountControl />
            <CartButton />
          </div>
        </div>

        <div className="pb-3 md:hidden">
          <ProductSearch />
        </div>
      </MainContainer>
      <MobileNavigation open={mobileOpen} onClose={closeMobile} />
    </header>
  )
}
