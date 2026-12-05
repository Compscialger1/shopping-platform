import { useApiMode } from '@/app/context/ApiModeContext'
import { API_BASE_URL } from '@/app/api/core/config'

/** Shown only in demo mode so sample data is never mistaken for the real backend. */
export default function AnnouncementBar() {
  const { mode, reason, liveReachable, switchTo } = useApiMode()
  if (mode !== 'demo') return null
  const fallback = reason === 'auto' && liveReachable === false

  return (
    <div className="bg-brand-800 text-white">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-center gap-x-3 gap-y-0.5 px-4 py-2 text-center text-[13px] sm:px-6 lg:px-8">
        <span className="text-white/80">
          {fallback
            ? `Demo store with sample data: the API at ${API_BASE_URL} couldn't be reached.`
            : "You're browsing the demo store. Sample data is saved only in this browser."}
        </span>
        <button
          type="button"
          onClick={() => switchTo(fallback ? 'auto' : 'live')}
          className="font-semibold text-white underline decoration-white/40 underline-offset-4 transition-colors hover:decoration-white"
        >
          {fallback ? 'Retry connection' : 'Use live API'}
        </button>
      </div>
    </div>
  )
}
