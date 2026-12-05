import { productImageFor } from '@/app/utils/productImages'

interface ProductImageProps {
  name: string
  className?: string
  imgClassName?: string
  dimmed?: boolean
  eager?: boolean
}

/** Generic photo picked from the product name; the API itself provides no imagery. */
export default function ProductImage({ name, className = '', imgClassName = '', dimmed = false, eager = false }: ProductImageProps) {
  const src = productImageFor(name)
  return (
    <div className={`@container relative overflow-hidden bg-tile ${className}`}>
      {src ? (
        <img
          src={src}
          alt=""
          draggable={false}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className={`h-full w-full object-cover ${dimmed ? 'opacity-50 saturate-50' : ''} ${imgClassName}`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center" aria-hidden="true">
          <span className={`select-none text-[34cqw] font-semibold leading-none text-[#dcd7e8] ${imgClassName}`}>
            {name.trim().charAt(0).toUpperCase() || 'A'}
          </span>
        </div>
      )}
    </div>
  )
}
