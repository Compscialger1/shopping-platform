import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { useApiMode } from '@/app/context/ApiModeContext'
import { useAuth } from '@/app/context/AuthContext'
import { DEMO_CREDENTIALS } from '@/app/api/mock/demoData'
import AuthLayout from '@/app/components/auth/AuthLayout'
import LoginForm from '@/app/components/auth/LoginForm'

export default function LoginPage() {
  const { isAuthenticated } = useAuth()
  const { mode } = useApiMode()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  const destination = from && !from.startsWith('/login') && !from.startsWith('/signup') ? from : '/'

  if (isAuthenticated) return <Navigate to={destination} replace />

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to your account to manage your cart and orders."
      asideTitle="Everyday tech, thoughtfully chosen."
      asideText="Sign in to fill your cart, check out in seconds and keep track of every order."
      footer={
        <>
          New to Amethyst?{' '}
          <Link to="/signup" state={{ from }} className="font-semibold text-brand-600 hover:text-brand-800">
            Create an account
          </Link>
        </>
      }
    >
      <LoginForm
        onSuccess={() => navigate(destination, { replace: true })}
        demoCredentials={mode === 'demo' ? DEMO_CREDENTIALS : undefined}
      />
    </AuthLayout>
  )
}
