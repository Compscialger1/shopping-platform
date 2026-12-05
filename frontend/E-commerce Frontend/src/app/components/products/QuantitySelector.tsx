import { Minus, Plus } from 'lucide-react'

interface QuantitySelectorProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
  label?: string
}

const heights = { sm: 'h-9', md: 'h-11', lg: 'h-[52px]' }

export default function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = Infinity,
  disabled = false,
  size = 'md',
  label = 'Quantity',
}: QuantitySelectorProps) {
  const btn = `flex ${heights[size]} ${size === 'lg' ? 'w-12' : 'w-10'} items-center justify-center text-ink/70 transition-colors hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:text-ink/70`

  return (
    <div role="group" aria-label={label} className={`inline-flex items-center rounded-full border border-line-strong bg-white ${disabled ? 'opacity-60' : ''}`}>
      <button
        type="button"
        className={btn}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
      >
        <Minus size={15} strokeWidth={2.25} />
      </button>
      <span aria-live="polite" className="min-w-6 text-center text-sm font-semibold tabular-nums text-ink">
        {value}
      </span>
      <button
        type="button"
        className={btn}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        <Plus size={15} strokeWidth={2.25} />
      </button>
    </div>
  )
}
