// Grey pulsing boxes in the shape of the bookings page, shown while the bookings load
export function BookingsPageSkeleton() {
  const boxClasses = 'animate-pulse rounded-2xl bg-surface-muted ring-1 ring-inset ring-line'

  return (
    <div role="status" aria-label="Loading bookings" className="mt-8 space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
        <div className={`h-26 ${boxClasses}`} />
        <div className={`h-26 ${boxClasses}`} />
        <div className={`h-26 ${boxClasses}`} />
        <div className={`h-26 ${boxClasses}`} />
      </div>
      <div className={`h-40 ${boxClasses}`} />
      <div className={`h-96 ${boxClasses}`} />
    </div>
  )
}
