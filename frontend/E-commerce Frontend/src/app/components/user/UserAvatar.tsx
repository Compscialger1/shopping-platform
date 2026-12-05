import { initials } from '@/app/utils/format'

const sizes = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-lg',
}

export default function UserAvatar({ name, size = 'sm' }: { name: string; size?: keyof typeof sizes }) {
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-full bg-brand-500 font-semibold text-white ${sizes[size]}`}>
      {initials(name)}
    </span>
  )
}
