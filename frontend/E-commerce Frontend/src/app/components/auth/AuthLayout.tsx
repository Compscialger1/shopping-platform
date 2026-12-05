import type { ReactNode } from 'react'
import { Link } from 'react-router'
import heroImage from '@/assets/hero.webp'
import BrandLogo from '@/app/components/layout/BrandLogo'

interface AuthLayoutProps {
  title: string
  subtitle: string
  asideTitle: string
  asideText: string
  children: ReactNode
  footer: ReactNode
}

/** Split layout shared by the sign-in and sign-up pages. */
export default function AuthLayout({ title, subtitle, asideTitle, asideText, children, footer }: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-brand-700 lg:block">
        <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover object-[62%_center]" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-brand-900/75 via-brand-800/15 to-transparent" />
        <div className="relative flex h-full flex-col justify-between p-12 xl:p-16">
          <BrandLogo />
          <div className="max-w-md text-white">
            <h2 className="text-4xl font-semibold leading-[1.1] tracking-[-0.025em]">{asideTitle}</h2>
            <p className="mt-4 text-base leading-relaxed text-white/80">{asideText}</p>
          </div>
        </div>
      </aside>

      <main className="flex flex-col px-6 py-6 sm:px-12">
        <div className="flex items-center justify-between">
          <span className="lg:hidden">
            <BrandLogo />
          </span>
          <Link to="/" className="ml-auto text-sm font-medium text-muted transition-colors hover:text-ink">
            Continue browsing
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-[400px]">
            <h1 className="text-3xl font-semibold tracking-[-0.025em] text-ink">{title}</h1>
            <p className="mt-2 text-[15px] text-muted">{subtitle}</p>
            <div className="mt-8">{children}</div>
            <div className="mt-8 border-t border-line pt-6 text-center text-sm text-muted">{footer}</div>
          </div>
        </div>
      </main>
    </div>
  )
}
