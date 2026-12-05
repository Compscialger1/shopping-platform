import { NavLink } from 'react-router'
import { useAuth } from '@/app/context/AuthContext'
import { NAV_ITEMS } from './navItems'

export default function HorizontalNavigation() {
  const { isAuthenticated } = useAuth()
  const items = NAV_ITEMS.filter((i) => !i.requiresAuth || isAuthenticated)

  return (
    <nav aria-label="Main" className="hidden h-full shrink-0 md:block">
      <ul className="flex h-full items-center gap-5 lg:gap-7">
        {items.map((item) => (
          <li key={item.to} className="h-full">
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative flex h-full items-center whitespace-nowrap text-sm font-medium transition-colors duration-200 ${
                  isActive ? 'text-brand-600' : 'text-ink/70 hover:text-ink'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-brand-500 transition-opacity duration-200 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
