import type { ReactNode } from 'react'

interface EmptyStateProps {
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

export default function EmptyState({ title, description, action, className = '' }: EmptyStateProps) {
  return (
    <div className={`mx-auto flex max-w-md flex-col items-center px-6 py-20 text-center ${className}`}>
      <h3 className="text-xl font-semibold tracking-tight text-ink">{title}</h3>
      {description && <p className="mt-2 text-[15px] leading-relaxed text-muted">{description}</p>}
      {action && <div className="mt-7 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  )
}
