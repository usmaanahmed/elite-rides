import { useCurrentTime } from '../hooks/useCurrentTime'

type LiveIndicatorProps = {
  // When the live data was last loaded (ms). 0 = not loaded yet
  updatedAt: number
  // true when the last reload failed (e.g. the server is down)
  hasError: boolean
  className?: string
}

// Small "● Live · Updated 3s ago" pill. The dot pulses while the data is live.
export function LiveIndicator({ updatedAt, hasError, className = '' }: LiveIndicatorProps) {
  const now = useCurrentTime()

  let statusText = 'Connecting…'
  if (updatedAt > 0) {
    const secondsAgo = Math.max(0, Math.round((now - updatedAt) / 1000))
    statusText = `Updated ${secondsAgo}s ago`
  }

  let dotColor = 'bg-success'
  let label = 'Live'
  if (hasError) {
    dotColor = 'bg-danger'
    label = 'Reconnecting'
  }

  return (
    <div
      className={`inline-flex h-10 items-center gap-2.5 rounded-xl border border-line bg-surface px-3.5 text-xs shadow-[0_1px_2px_rgba(16,24,40,0.04)] ${className}`}
    >
      <span className="relative flex size-2.5">
        {!hasError && <span className={`absolute inline-flex size-full animate-ping rounded-full opacity-60 ${dotColor}`} />}
        <span className={`relative inline-flex size-2.5 rounded-full ${dotColor}`} />
      </span>
      <span className="font-semibold text-ink">{label}</span>
      <span className="text-muted tabular-nums">· {statusText}</span>
    </div>
  )
}
