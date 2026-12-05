import { useRef, useState, type FormEvent } from 'react'
import { useAuth } from '@/app/context/AuthContext'
import { useToast } from '@/app/context/ToastContext'
import { ApiRequestError } from '@/app/api/core/errors'
import Button from '@/app/components/ui/Button'
import FormInput from '@/app/components/ui/FormInput'
import PasswordInput from '@/app/components/ui/PasswordInput'

type Field = 'username' | 'password' | 'confirm'
type FieldErrors = Partial<Record<Field, string>>

const USERNAME_PATTERN = /^[a-zA-Z0-9._-]+$/
const MIN_PASSWORD = 6

function validate(values: Record<Field, string>): FieldErrors {
  const errors: FieldErrors = {}
  const username = values.username.trim()
  if (!username) errors.username = 'Please choose a username.'
  else if (username.length < 3 || username.length > 32) errors.username = 'Use between 3 and 32 characters.'
  else if (!USERNAME_PATTERN.test(username)) errors.username = 'Use letters, numbers, dots, dashes or underscores only.'

  if (!values.password) errors.password = 'Please choose a password.'
  else if (values.password.length < MIN_PASSWORD) errors.password = `Use at least ${MIN_PASSWORD} characters.`

  if (!values.confirm) errors.confirm = 'Please confirm your password.'
  else if (values.confirm !== values.password) errors.confirm = "Passwords don't match."
  return errors
}

export default function SignupForm({ onSuccess }: { onSuccess: () => void }) {
  const { register } = useAuth()
  const toast = useToast()
  const [values, setValues] = useState<Record<Field, string>>({ username: '', password: '', confirm: '' })
  const [touched, setTouched] = useState<Record<Field, boolean>>({ username: false, password: false, confirm: false })
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const refs = {
    username: useRef<HTMLInputElement>(null),
    password: useRef<HTMLInputElement>(null),
    confirm: useRef<HTMLInputElement>(null),
  }

  const showErrors = (next: Record<Field, string>, t: Record<Field, boolean>) => {
    const all = validate(next)
    setErrors({
      username: t.username ? all.username : undefined,
      password: t.password ? all.password : undefined,
      confirm: t.confirm ? all.confirm : undefined,
    })
  }

  const change = (field: Field, value: string) => {
    const next = { ...values, [field]: value }
    setValues(next)
    setFormError(null)
    showErrors(next, touched)
  }

  const blur = (field: Field) => {
    const t = { ...touched, [field]: true }
    setTouched(t)
    showErrors(values, t)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (submitting) return
    const allTouched = { username: true, password: true, confirm: true }
    setTouched(allTouched)
    const found = validate(values)
    setErrors(found)
    const firstInvalid = (['username', 'password', 'confirm'] as Field[]).find((f) => found[f])
    if (firstInvalid) return refs[firstInvalid].current?.focus()

    setSubmitting(true)
    setFormError(null)
    try {
      const me = await register({ username: values.username.trim(), password: values.password }, true)
      toast.success('Account created', `Welcome to Amethyst, ${me.username}.`)
      onSuccess()
    } catch (err) {
      if (err instanceof ApiRequestError && err.kind === 'conflict') {
        setErrors((prev) => ({ ...prev, username: 'That username is already taken. Try another one.' }))
        refs.username.current?.focus()
        toast.error('Username unavailable', 'That username is already taken.')
      } else {
        const message =
          err instanceof ApiRequestError
            ? err.kind === 'not-found'
              ? "Sign up isn't available on this server yet. Please contact the store."
              : err.message
            : 'An unexpected error occurred. Please try again.'
        setFormError(message)
        toast.error('Sign up failed', message)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const invalid = Object.values(errors).some(Boolean)

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError && (
        <div role="alert" className="rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-sm font-medium text-danger animate-fade-in">
          {formError}
        </div>
      )}
      <FormInput
        ref={refs.username}
        label="Username"
        name="username"
        autoComplete="username"
        placeholder="Choose a username"
        hint="3–32 characters: letters, numbers, dots, dashes or underscores."
        value={values.username}
        error={errors.username}
        disabled={submitting}
        onChange={(e) => change('username', e.target.value)}
        onBlur={() => blur('username')}
      />
      <PasswordInput
        ref={refs.password}
        label="Password"
        name="new-password"
        autoComplete="new-password"
        placeholder="Create a password"
        hint={`At least ${MIN_PASSWORD} characters.`}
        value={values.password}
        error={errors.password}
        disabled={submitting}
        onChange={(e) => change('password', e.target.value)}
        onBlur={() => blur('password')}
      />
      <PasswordInput
        ref={refs.confirm}
        label="Confirm password"
        name="confirm-password"
        autoComplete="new-password"
        placeholder="Repeat your password"
        value={values.confirm}
        error={errors.confirm}
        disabled={submitting}
        onChange={(e) => change('confirm', e.target.value)}
        onBlur={() => blur('confirm')}
      />
      <Button type="submit" size="lg" className="w-full" loading={submitting} disabled={submitting || (touched.confirm && invalid)}>
        {submitting ? 'Creating account…' : 'Create account'}
      </Button>
    </form>
  )
}
