import { useMemo } from 'react'
import heroImage from '@/assets/hero.webp'
import { useAuth } from '@/app/context/AuthContext'
import { useCart } from '@/app/context/CartContext'
import { useCatalog } from '@/app/context/CatalogContext'
import { pluralize } from '@/app/utils/format'
import { stockLevel } from '@/app/utils/stock'
import { ButtonLink } from '@/app/components/ui/Button'
import MainContainer from '@/app/components/layout/MainContainer'
import SectionHeading from '@/app/components/layout/SectionHeading'
import CatalogResults from '@/app/components/products/CatalogResults'
import ProductGrid from '@/app/components/products/ProductGrid'

const FEATURED_COUNT = 8

function Hero() {
  const { isAuthenticated } = useAuth()
  return (
    <section className="overflow-hidden rounded-3xl bg-[#f3eef8] md:grid md:grid-cols-2">
      <div className="px-6 py-12 sm:px-12 sm:py-16 md:self-center md:px-10 lg:px-14 lg:py-20 xl:px-16 xl:py-24">
        <p className="text-sm font-semibold text-brand-600">The Amethyst store</p>
        <h1 className="mt-4 text-[40px] font-semibold leading-[1.04] tracking-[-0.035em] text-ink sm:text-5xl md:text-[40px] lg:text-5xl xl:text-[58px]">
          Everyday tech, thoughtfully chosen.
        </h1>
        <p className="mt-5 max-w-md text-[17px] leading-relaxed text-ink/65">
          Devices and accessories with live availability, a cart that keeps up with you and a checkout that takes seconds.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <ButtonLink to="/shop" size="lg">
            Shop all products
          </ButtonLink>
          <ButtonLink to={isAuthenticated ? '/orders' : '/login'} variant="outline" size="lg" className="bg-white/70">
            {isAuthenticated ? 'Track my orders' : 'Sign in'}
          </ButtonLink>
        </div>
      </div>
      <div className="relative aspect-[16/10] md:aspect-auto md:min-h-[380px]">
        <img src={heroImage} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover object-right" />
        {/* Blend the photo into the panel colour on the seam side. */}
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-[#f3eef8] to-transparent md:hidden" />
        <div aria-hidden="true" className="absolute inset-y-0 left-0 hidden w-2/5 bg-gradient-to-r from-[#f3eef8] via-[#f3eef8]/50 to-transparent md:block" />
      </div>
    </section>
  )
}

function AccountBand() {
  const { isAuthenticated, user } = useAuth()
  const { itemCount } = useCart()

  const content = !isAuthenticated
    ? {
        title: 'Your cart, saved to your account.',
        text: 'Create a free account to add products, check out and keep track of every order.',
        cta: { to: '/signup', label: 'Create account' },
      }
    : itemCount > 0
      ? {
          title: `Ready when you are, ${user?.username}.`,
          text: `You have ${pluralize(itemCount, 'item')} waiting in your cart.`,
          cta: { to: '/cart', label: 'Go to cart' },
        }
      : {
          title: `Welcome back, ${user?.username}.`,
          text: 'Every order you place is saved to your order history.',
          cta: { to: '/orders', label: 'View my orders' },
        }

  return (
    <section className="grid items-center gap-6 rounded-3xl bg-brand-700 px-8 py-10 text-white sm:px-12 sm:py-12 md:grid-cols-[1fr_auto]">
      <div>
        <h2 className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">{content.title}</h2>
        <p className="mt-2 text-[15px] text-white/75">{content.text}</p>
      </div>
      <ButtonLink to={content.cta.to} variant="secondary" size="lg" className="bg-white text-brand-700 hover:bg-brand-50">
        {content.cta.label}
      </ButtonLink>
    </section>
  )
}

export default function HomePage() {
  const { products, status } = useCatalog()

  // Available products first, keeping catalog order.
  const featured = useMemo(
    () => [...products].sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0)).slice(0, FEATURED_COUNT),
    [products],
  )
  const lowStock = useMemo(() => products.filter((p) => stockLevel(p.stock) === 'low').slice(0, 4), [products])

  return (
    <>
      <MainContainer className="pt-6 sm:pt-8">
        <Hero />
      </MainContainer>

      <MainContainer className="mt-16 sm:mt-20">
        <SectionHeading
          title="Featured products"
          description="A selection from our current catalog."
          link={status === 'success' && products.length > 0 ? { to: '/shop', label: 'View all' } : undefined}
        />
        <CatalogResults
          products={featured}
          query=""
          onClear={() => undefined}
          // Keep rows complete: 6 items in the 3-column range, 8 otherwise.
          gridClassName="min-[860px]:max-xl:[&>*:nth-child(n+7)]:hidden"
        />
      </MainContainer>

      {status === 'success' && lowStock.length > 0 && (
        <MainContainer className="mt-20 sm:mt-24">
          <SectionHeading title="Only a few left" description="Low on stock right now. Order soon if you have your eye on one." />
          <ProductGrid products={lowStock} />
        </MainContainer>
      )}

      <MainContainer className="mt-20 sm:mt-24">
        <AccountBand />
      </MainContainer>
    </>
  )
}
