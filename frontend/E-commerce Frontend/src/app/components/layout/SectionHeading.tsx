import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'

export default function SectionHeading({
  title,
  description,
  link,
  aside,
}: {
  title: string
  description?: ReactNode
  link?: { to: string; label: string }
  aside?: ReactNode
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-[28px]">{title}</h2>
        {description && <p className="mt-1.5 text-[15px] text-muted">{description}</p>}
      </div>
      {aside}
      {link && (
        <Link to={link.to} className="group inline-flex items-center gap-1.5 text-sm font-semibold text-ink transition-colors hover:text-brand-600">
          {link.label}
          <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  )
}
