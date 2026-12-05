import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useApiMode } from '@/app/context/ApiModeContext'
import { useAuth } from '@/app/context/AuthContext'
import { API_BASE_URL } from '@/app/api/core/config'
import { healthService } from '@/app/api/pages/healthService'
import ConfirmationDialog from '@/app/components/feedback/ConfirmationDialog'
import BrandLogo from './BrandLogo'
import MainContainer from './MainContainer'

function FooterColumn({ title, links }: { title: string; links: { to: string; label: string }[] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      <ul className="mt-4 space-y-3">
        {links.map((l) => (
          <li key={l.to}>
            <Link to={l.to} className="text-sm text-muted transition-colors hover:text-ink">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function DataSource() {
  const { mode, switchTo, resetDemo } = useApiMode()
  const [up, setUp] = useState<boolean | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => {
    let active = true
    healthService.isUp().then((ok) => active && setUp(ok))
    return () => {
      active = false
    }
  }, [])

  const dot = up === null ? 'bg-[#c9c7d4]' : up ? 'bg-success' : 'bg-danger'
  const status = up === null ? 'Checking…' : up ? 'Online' : 'Unavailable'
  const action = 'text-left text-sm text-muted underline-offset-4 transition-colors hover:text-ink hover:underline'

  return (
    <div>
      <h3 className="text-sm font-semibold text-ink">Store data</h3>
      <div className="mt-4 space-y-3 text-sm">
        <p className="flex items-center gap-2 text-ink">
          <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden="true" />
          {mode === 'demo' ? 'Demo store' : 'Live API'}
          <span className="text-muted">· {status}</span>
        </p>
        {mode === 'live' ? (
          <>
            <p className="break-all text-[13px] text-muted">{API_BASE_URL}</p>
            <button type="button" className={action} onClick={() => switchTo('demo')}>
              Switch to demo store
            </button>
          </>
        ) : (
          <div className="flex flex-col items-start gap-3">
            <button type="button" className={action} onClick={() => switchTo('live')}>
              Switch to live API
            </button>
            <button type="button" className={action} onClick={() => setConfirmReset(true)}>
              Reset demo data
            </button>
          </div>
        )}
      </div>
      <ConfirmationDialog
        open={confirmReset}
        title="Reset the demo store?"
        description="Sample stock, carts and orders saved in this browser will be restored to their original state, and you'll be signed out."
        confirmLabel="Reset demo data"
        confirmVariant="danger"
        onConfirm={resetDemo}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  )
}

export default function AppFooter() {
  const { isAuthenticated } = useAuth()
  const account = isAuthenticated
    ? [
        { to: '/profile', label: 'My account' },
        { to: '/orders', label: 'My orders' },
        { to: '/cart', label: 'My cart' },
      ]
    : [
        { to: '/login', label: 'Sign in' },
        { to: '/signup', label: 'Create account' },
      ]

  return (
    <footer className="mt-28 border-t border-line">
      <MainContainer className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.3fr]">
        <div className="max-w-xs">
          <BrandLogo />
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Everyday technology, carefully chosen. Live stock, a simple cart and a quick checkout.
          </p>
        </div>
        <FooterColumn
          title="Shop"
          links={[
            { to: '/', label: 'Home' },
            { to: '/shop', label: 'All products' },
          ]}
        />
        <FooterColumn title="Account" links={account} />
        <DataSource />
      </MainContainer>
      <div className="border-t border-line">
        <MainContainer className="flex flex-col gap-2 py-6 text-[13px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Amethyst. All rights reserved.</p>
          <p>Prices shown in DZD</p>
        </MainContainer>
      </div>
    </footer>
  )
}
