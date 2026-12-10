type BookingInfoItemProps = {
  label: string
  value: string
}

// One small grey label with its value underneath. Use inside a <dl>.
export function BookingInfoItem({ label, value }: BookingInfoItemProps) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 break-words text-sm font-medium text-ink">{value || '–'}</dd>
    </div>
  )
}
