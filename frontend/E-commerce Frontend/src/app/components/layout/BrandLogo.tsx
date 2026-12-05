import { Link } from 'react-router'

export function BrandMark({ size = 30, inverted = false }: { size?: number; inverted?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill={inverted ? '#ffffff' : '#7047D7'} />
      <path d="M16 7 24 12v8l-8 5-8-5v-8l8-5Z" fill={inverted ? '#E1D7FF' : '#5131A8'} />
      <path d="M16 7 24 12l-8 5-8-5 8-5Z" fill={inverted ? '#ffffff' : '#9A78EC'} />
      <path d="M16 17v8l-8-5v-8l8 5Z" fill={inverted ? '#C7B4FA' : '#7047D7'} />
    </svg>
  )
}

export default function BrandLogo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="Amethyst home">
      <BrandMark inverted={inverted} />
      <span className={`text-lg font-bold tracking-[-0.02em] ${inverted ? 'text-white' : 'text-ink'}`}>Amethyst</span>
    </Link>
  )
}
