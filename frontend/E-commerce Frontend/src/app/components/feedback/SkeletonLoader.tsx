export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`skeleton ${className}`} />
}

export function ProductCardSkeleton() {
  return (
    <div>
      <Skeleton className="aspect-square rounded-2xl" />
      <Skeleton className="mt-4 h-4 w-3/4" />
      <Skeleton className="mt-2 h-4 w-1/3" />
      <Skeleton className="mt-4 h-11 rounded-full" />
    </div>
  )
}

export function CartItemSkeleton() {
  return (
    <div className="flex items-center gap-5 border-b border-line py-6">
      <Skeleton className="h-24 w-24 shrink-0 rounded-xl" />
      <div className="flex-1 space-y-2.5">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-3.5 w-1/4" />
      </div>
      <Skeleton className="hidden h-9 w-28 rounded-full sm:block" />
      <Skeleton className="h-5 w-16" />
    </div>
  )
}

export function OrderCardSkeleton() {
  return (
    <div className="flex items-center gap-4 border-b border-line py-6">
      <div className="flex-1 space-y-2.5">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3.5 w-48" />
      </div>
      <Skeleton className="h-5 w-20" />
    </div>
  )
}

export default Skeleton
