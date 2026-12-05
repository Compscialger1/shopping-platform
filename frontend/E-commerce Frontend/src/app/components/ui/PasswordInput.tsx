import { forwardRef, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import FormInput, { type FormInputProps } from './FormInput'

const PasswordInput = forwardRef<HTMLInputElement, Omit<FormInputProps, 'type' | 'trailing'>>(function PasswordInput(props, ref) {
  const [visible, setVisible] = useState(false)
  return (
    <FormInput
      ref={ref}
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:text-ink"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      }
      {...props}
    />
  )
})

export default PasswordInput
