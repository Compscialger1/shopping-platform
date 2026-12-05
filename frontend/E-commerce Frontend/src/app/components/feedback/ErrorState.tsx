import { useApiMode } from '@/app/context/ApiModeContext'
import Button from '@/app/components/ui/Button'

interface ErrorStateProps {
  title?: string
  message: string
  onRetry?: () => void
  retrying?: boolean
  className?: string
}

export default function ErrorState({ title, message, onRetry, retrying, className = '' }: ErrorStateProps) {
  const { mode, switchTo } = useApiMode()
  const offline = message.toLowerCase().includes("couldn't reach")

  return (
    <div role="alert" className={`mx-auto flex max-w-md flex-col items-center px-6 py-20 text-center ${className}`}>
      <p className="text-sm font-semibold text-danger">{offline ? 'Connection problem' : 'Something went wrong'}</p>
      <h3 className="mt-2 text-xl font-semibold tracking-tight text-ink">{title ?? (offline ? 'Server unavailable' : 'Please try again')}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">{message}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        {onRetry && (
          <Button onClick={onRetry} loading={retrying}>
            Try again
          </Button>
        )}
        {offline && mode === 'live' && (
          <Button variant="outline" onClick={() => switchTo('demo')}>
            Browse the demo store
          </Button>
        )}
      </div>
    </div>
  )
}
