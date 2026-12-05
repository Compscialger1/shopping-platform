import ConfirmationDialog from '@/app/components/feedback/ConfirmationDialog'
import { formatPrice, pluralize } from '@/app/utils/format'

interface Props {
  open: boolean
  loading: boolean
  total: number
  units: number
  onConfirm: () => void
  onCancel: () => void
}

export default function OrderConfirmationModal({ open, loading, total, units, onConfirm, onCancel }: Props) {
  return (
    <ConfirmationDialog
      open={open}
      loading={loading}
      title="Are you sure you want to place this order?"
      description="Your cart will be turned into an order and the items will be reserved for you."
      confirmLabel={loading ? 'Placing order…' : 'Confirm Order'}
      onConfirm={onConfirm}
      onCancel={onCancel}
    >
      <div className="flex items-center justify-between rounded-xl bg-surface px-4 py-3.5">
        <span className="text-sm text-muted">{pluralize(units, 'item')}</span>
        <span className="text-lg font-semibold tabular-nums text-ink">{formatPrice(total)}</span>
      </div>
    </ConfirmationDialog>
  )
}
