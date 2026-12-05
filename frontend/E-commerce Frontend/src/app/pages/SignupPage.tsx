import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { useApiMode } from '@/app/context/ApiModeContext'
import { useAuth } from '@/app/context/AuthContext'
import AuthLayout from '@/app/components/auth/AuthLayout'
import SignupForm from '@/app/components/auth/SignupForm'

export default function SignupPage() {
  const { isAuthenticated } = useAuth()
  const { mode } = useApiMode()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  const destination = from && !from.startsWith('/login') && !from.startsWith('/signup') ? from : '/'

  if (isAuthenticated) return <Navigate to={destination} replace />

  return (
    <AuthLayout
      title="Create your account"
      subtitle={
        mode === 'demo'
          ? 'It only takes a moment. In the demo store, new accounts are saved in this browser only.'
          : 'It only takes a moment. Then you can fill your cart and check out.'
      }
      asideTitle="Join Amethyst."
      asideText="One account for your cart, a quick checkout and a full history of your orders."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" state={{ from }} className="font-semibold text-brand-600 hover:text-brand-800">
            Sign in
          </Link>
        </>
      }
    >
      <SignupForm onSuccess={() => navigate(destination, { replace: true })} />
    </AuthLayout>
  )
}
