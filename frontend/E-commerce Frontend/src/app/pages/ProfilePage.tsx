import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ChevronRight } from 'lucide-react'
import { useAuth } from '@/app/context/AuthContext'
import { useCart } from '@/app/context/CartContext'
import { ApiRequestError, getErrorMessage } from '@/app/api/core/errors'
import { pluralize } from '@/app/utils/format'
import Button from '@/app/components/ui/Button'
import MainContainer from '@/app/components/layout/MainContainer'
import PageHeader from '@/app/components/layout/PageHeader'
import ErrorState from '@/app/components/feedback/ErrorState'
import { Skeleton } from '@/app/components/feedback/SkeletonLoader'
import ProfileInformation from '@/app/components/user/ProfileInformation'
import UserAvatar from '@/app/components/user/UserAvatar'

export default function ProfilePage() {
  const { user, persistent, refreshUser, logout } = useAuth()
  const { itemCount } = useCart()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [error, setError] = useState<string | null>(null)

  // Always confirm account details with GET /me.
  const load = useCallback(async () => {
    setStatus('loading')
    try {
      await refreshUser()
      setStatus('success')
    } catch (err) {
      if (err instanceof ApiRequestError && err.kind === 'unauthorized') return
      setError(getErrorMessage(err, 'Unable to load your account.'))
      setStatus('error')
    }
  }, [refreshUser])

  useEffect(() => {
    void load()
  }, [load])

  const links = [
    { to: '/orders', title: 'My orders', text: 'Review your order history' },
    { to: '/cart', title: 'My cart', text: itemCount ? `${pluralize(itemCount, 'item')} waiting` : 'Your cart is empty' },
  ]
  const ready = status === 'success' && user

  return (
    <MainContainer className="max-w-3xl">
      <PageHeader title="My account" description="Your account details as registered with the store." />

      {status === 'error' ? (
        <ErrorState title="Unable to load your account" message={error ?? 'Please try again.'} onRetry={() => void load()} />
      ) : (
        <>
          <section className="rounded-2xl border border-line">
            <div className="flex items-center gap-4 border-b border-line px-6 py-6">
              {ready ? <UserAvatar name={user.username} size="lg" /> : <Skeleton className="h-14 w-14 rounded-full" />}
              <div className="min-w-0">
                {ready ? (
                  <>
                    <p className="truncate text-lg font-semibold text-ink">{user.username}</p>
                    <p className="text-sm text-muted">Customer ID {user.userId}</p>
                  </>
                ) : (
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-36" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                )}
              </div>
            </div>
            <div className="px-6">
              {ready ? (
                <ProfileInformation user={user} persistent={persistent} />
              ) : (
                <div className="space-y-6 py-6">
                  {[0, 1, 2].map((i) => (
                    <Skeleton key={i} className="h-4 w-2/3" />
                  ))}
                </div>
              )}
            </div>
          </section>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-line px-6 py-5 transition-colors hover:border-line-strong hover:bg-surface"
              >
                <span>
                  <span className="block text-[15px] font-semibold text-ink">{l.title}</span>
                  <span className="mt-0.5 block text-sm text-muted">{l.text}</span>
                </span>
                <ChevronRight size={18} className="text-muted transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>

          <Button variant="outline" className="mt-8 hover:border-danger hover:text-danger" onClick={logout}>
            Log out
          </Button>
        </>
      )}
    </MainContainer>
  )
}
