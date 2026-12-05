import type { CurrentUser } from '@/app/api/types/api'

export default function ProfileInformation({ user, persistent }: { user: CurrentUser; persistent: boolean }) {
  const rows = [
    { label: 'Username', value: user.username },
    { label: 'User ID', value: String(user.userId) },
    { label: 'Session', value: persistent ? 'Kept signed in on this device' : 'Signed in for this browser session' },
  ]
  return (
    <dl className="divide-y divide-line">
      {rows.map((r) => (
        <div key={r.label} className="grid gap-1 py-4 sm:grid-cols-[180px_1fr] sm:gap-6">
          <dt className="text-sm text-muted">{r.label}</dt>
          <dd className="text-sm font-medium text-ink">{r.value}</dd>
        </div>
      ))}
    </dl>
  )
}
