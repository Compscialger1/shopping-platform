import EmptyState from '@/app/components/feedback/EmptyState'
import { ButtonLink } from '@/app/components/ui/Button'

export default function EmptyCart() {
  return (
    <div className="rounded-2xl bg-surface">
      <EmptyState
        title="Your cart is currently empty."
        description="Browse the catalog and add a few favourites. They'll wait for you here until you're ready to check out."
        action={
          <ButtonLink to="/shop" size="lg">
            Continue Shopping
          </ButtonLink>
        }
      />
    </div>
  )
}
