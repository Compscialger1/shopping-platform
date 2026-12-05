import type { ReactNode } from 'react'
import Breadcrumbs, { type Crumb } from './Breadcrumbs'

export default function PageHeader({
  title,
  description,
  actions,
  breadcrumbs,
}: {
  title: string
  description?: ReactNode
  actions?: ReactNode
  breadcrumbs?: Crumb[]
}) {
  return (
    <div className="pb-8 pt-8 sm:pt-10">
      {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
      <div className={`flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between ${breadcrumbs ? 'mt-4' : ''}`}>
        <div>
          <h1 className="text-3xl font-semibold tracking-[-0.025em] text-ink sm:text-4xl">{title}</h1>
          {description && <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
      </div>
    </div>
  )
}
