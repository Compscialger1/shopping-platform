import { useRef, useState, type FormEvent } from 'react'
import { useAuth } from '@/app/context/AuthContext'
import { useToast } from '@/app/context/ToastContext'
import { ApiRequestError } from '@/app/api/core/errors'
import Button from '@/app/components/ui/Button'
import FormInput from '@/app/components/ui/FormInput'
import PasswordInput from '@/app/components/ui/PasswordInput'

interface FieldErrors {
  username?: string
  password?: string
}

function validate(username: string, password: string): FieldErrors {
  const errors: FieldErrors = {}
  if (!username.trim()) errors.username = 'Please enter your username.'
  if (!password) errors.password = 'Please enter your password.'
  return errors
}

interface LoginFormProps {
  onSuccess: () => void
  /** Offered only in demo mode, where the in-browser API has sample accounts. */
  demoCredentials?: { username: string; password: string }
}

export default function LoginForm({ onSuccess, demoCredentials }: LoginFormProps) {
  const { login } = useAuth()
  const toast = useToast()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [touched, setTouched] = useState({ username: false, password: false })
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const usernameRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)

  const revalidate = (u: string, p: string, t = touched) => {
    const all = validate(u, p)
    setErrors({ username: t.username ? all.username : undefined, password: t.password ? all.password : undefined })
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setTouched({ username: true, password: true })
    const found = validate(username, password)
    setErrors(found)
    if (found.username) return usernameRef.current?.focus()
    if (found.password) return passwordRef.current?.focus()

    setSubmitting(true)
    setFormError(null)
    try {
      const me = await login({ username: username.trim(), password }, remember)
      toast.success('Login successful', `Welcome back, ${me.username}.`)
      onSuccess()
    } catch (err) {
      let message = 'An unexpected error occurred. Please try again.'
      if (err instanceof ApiRequestError) {
        message =
          err.kind === 'unauthorized' || err.kind === 'not-found' || err.kind === 'validation'
            ? 'Incorrect username or password. Please try again.'
            : err.message
      }
      setFormError(message)
      toast.error('Sign in failed', message)
      setPassword('')
      passwordRef.current?.focus()
    } finally {
      setSubmitting(false)
    }
  }

  const fillDemo = () => {
    if (!demoCredentials) return
    setUsername(demoCredentials.username)
    setPassword(demoCredentials.password)
    setErrors({})
    setFormError(null)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {demoCredentials && (
        <div className="flex items-center justify-between gap-4 rounded-xl bg-brand-50 px-4 py-3">
          <p className="text-[13px] leading-snug text-brand-800">
            Demo account: <span className="font-semibold">{demoCredentials.username}</span> /{' '}
            <span className="font-semibold">{demoCredentials.password}</span>
          </p>
          <button
            type="button"
            onClick={fillDemo}
            className="shrink-0 text-[13px] font-semibold text-brand-600 underline-offset-4 hover:text-brand-800 hover:underline"
          >
            Use it
          </button>
        </div>
      )}
      {formError && (
        <div role="alert" className="rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-sm font-medium text-danger animate-fade-in">
          {formError}
        </div>
      )}
      <FormInput
        ref={usernameRef}
        label="Username"
        name="username"
        autoComplete="username"
        placeholder="Your username"
        value={username}
        error={errors.username}
        disabled={submitting}
        onChange={(e) => {
          setUsername(e.target.value)
          setFormError(null)
          revalidate(e.target.value, password)
        }}
        onBlur={() => {
          const t = { ...touched, username: true }
          setTouched(t)
          revalidate(username, password, t)
        }}
      />
      <PasswordInput
        ref={passwordRef}
        label="Password"
        name="password"
        autoComplete="current-password"
        placeholder="Your password"
        value={password}
        error={errors.password}
        disabled={submitting}
        onChange={(e) => {
          setPassword(e.target.value)
          setFormError(null)
          revalidate(username, e.target.value)
        }}
        onBlur={() => {
          const t = { ...touched, password: true }
          setTouched(t)
          revalidate(username, password, t)
        }}
      />
      <label className="flex cursor-pointer select-none items-center gap-2.5 text-sm text-muted">
        <input
          type="checkbox"
          checked={remember}
          onChange={(e) => setRemember(e.target.checked)}
          className="h-4 w-4 cursor-pointer rounded border-line accent-brand-500"
        />
        Keep me signed in on this device
      </label>
      <Button
        type="submit"
        size="lg"
        className="w-full"
        loading={submitting}
        disabled={submitting || (touched.username && touched.password && Boolean(errors.username || errors.password))}
      >
        {submitting ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  )
}
