// Grey pulsing boxes in the shape of the dashboard, shown while it loads for the first time
export function DashboardSkeleton() {
  const boxClasses = 'animate-pulse rounded-2xl bg-surface-muted ring-1 ring-inset ring-line'

  return (
    <div role="status" aria-label="Loading dashboard" className="space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:gap-5 xl:grid-cols-3">
        <div className={`h-56 xl:col-span-2 ${boxClasses}`} />
        <div className={`h-56 ${boxClasses}`} />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:gap-5 xl:grid-cols-3">
        <div className={`h-80 xl:col-span-2 ${boxClasses}`} />
        <div className={`h-80 ${boxClasses}`} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 2xl:grid-cols-6">
        <div className={`h-32 ${boxClasses}`} />
        <div className={`h-32 ${boxClasses}`} />
        <div className={`h-32 ${boxClasses}`} />
        <div className={`h-32 ${boxClasses}`} />
        <div className={`h-32 ${boxClasses}`} />
        <div className={`h-32 ${boxClasses}`} />
      </div>
      <div className={`h-96 ${boxClasses}`} />
    </div>
  )
}
