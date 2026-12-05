import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ChevronDown } from 'lucide-react'
import { useAuth } from '@/app/context/AuthContext'
import UserAvatar from './UserAvatar'

export default function UserDropdown() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!user) return null

  const itemClass = 'flex h-10 w-full items-center rounded-lg px-3 text-sm text-ink transition-colors hover:bg-surface'

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex h-10 items-center gap-2 rounded-full pl-1 pr-2 transition-colors hover:bg-surface"
      >
        <UserAvatar name={user.username} />
        <span className="hidden max-w-[120px] truncate text-sm font-medium text-ink xl:block">{user.username}</span>
        <ChevronDown size={15} className={`text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div role="menu" className="absolute right-0 top-[calc(100%+10px)] w-60 rounded-xl border border-line bg-white p-1.5 shadow-pop animate-scale-in">
          <div className="border-b border-line px-3 pb-3 pt-2">
            <p className="truncate text-sm font-semibold text-ink">{user.username}</p>
            <p className="text-xs text-muted">Customer ID {user.userId}</p>
          </div>
          <div className="py-1.5">
            <Link role="menuitem" to="/profile" className={itemClass} onClick={() => setOpen(false)}>
              My account
            </Link>
            <Link role="menuitem" to="/orders" className={itemClass} onClick={() => setOpen(false)}>
              My orders
            </Link>
            <Link role="menuitem" to="/cart" className={itemClass} onClick={() => setOpen(false)}>
              My cart
            </Link>
          </div>
          <div className="border-t border-line pt-1.5">
            <button
              role="menuitem"
              type="button"
              onClick={() => {
                setOpen(false)
                logout()
              }}
              className="flex h-10 w-full items-center rounded-lg px-3 text-sm font-medium text-danger transition-colors hover:bg-danger-soft"
            >
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
