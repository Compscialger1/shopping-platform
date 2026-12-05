import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react'

export interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: string
  trailing?: ReactNode
}

const FormInput = forwardRef<HTMLInputElement, FormInputProps>(function FormInput(
  { label, error, hint, trailing, id, className = '', ...rest },
  ref,
) {
  const autoId = useId()
  const inputId = id ?? autoId
  const messageId = `${inputId}-message`

  return (
    <div className={className}>
      <label htmlFor={inputId} className="mb-2 block text-sm font-medium text-ink">
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          className={`h-12 w-full rounded-xl border bg-white px-4 text-[15px] text-ink outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#a9a7b8] disabled:bg-surface ${
            trailing ? 'pr-12' : ''
          } ${
            error
              ? 'border-danger focus:shadow-[0_0_0_4px_rgb(220_69_69/0.12)]'
              : 'border-line-strong hover:border-[#c4bfd3] focus:border-brand-500 focus:shadow-[0_0_0_4px_rgb(112_71_215/0.12)]'
          }`}
          {...rest}
        />
        {trailing && <span className="absolute inset-y-0 right-1.5 flex items-center">{trailing}</span>}
      </div>
      {error ? (
        <p id={messageId} role="alert" className="mt-1.5 text-[13px] font-medium text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="mt-1.5 text-[13px] text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  )
})

export default FormInput
