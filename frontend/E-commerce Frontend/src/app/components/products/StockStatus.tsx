import { STOCK_TONE, stockLabel, stockLevel } from '@/app/utils/stock'

export default function StockStatus({ stock, className = '' }: { stock: number; className?: string }) {
  const level = stockLevel(stock)
  const dot = level === 'out' ? 'bg-danger' : level === 'low' ? 'bg-warning' : 'bg-success'
  return (
    <span className={`inline-flex items-center gap-1.5 text-[13px] font-medium ${STOCK_TONE[level]} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />
      {stockLabel(stock)}
    </span>
  )
}
