import { useEffect, useState } from 'react'
import { BrowserRouter } from 'react-router'
import { resolveApiMode, type ResolvedApiMode } from '@/app/api/core/apiMode'
import { ApiModeProvider } from '@/app/context/ApiModeContext'
import { AuthProvider } from '@/app/context/AuthContext'
import { CartProvider } from '@/app/context/CartContext'
import { CatalogProvider } from '@/app/context/CatalogContext'
import { ToastProvider } from '@/app/context/ToastContext'
import LoadingSpinner from '@/app/components/feedback/LoadingSpinner'
import { BrandMark } from '@/app/components/layout/BrandLogo'
import AppRoutes from './routes'

function BootScreen() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5" role="status" aria-label="Loading the store">
      <BrandMark size={40} />
      <LoadingSpinner size={18} className="text-brand-500" />
    </div>
  )
}

export default function App() {
  const [apiMode, setApiMode] = useState<ResolvedApiMode | null>(null)

  // Decide between the live backend and the demo store before any data loads.
  useEffect(() => {
    let active = true
    void resolveApiMode().then((mode) => active && setApiMode(mode))
    return () => {
      active = false
    }
  }, [])

  if (!apiMode) return <BootScreen />

  return (
    <ApiModeProvider value={apiMode}>
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || undefined}>
        <ToastProvider>
          <AuthProvider>
            <CatalogProvider>
              <CartProvider>
                <AppRoutes />
              </CartProvider>
            </CatalogProvider>
          </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    </ApiModeProvider>
  )
}
