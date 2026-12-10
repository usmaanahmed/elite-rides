// Placeholder in the shape of a vehicle card, shown while prices load
export function VehicleCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-[28px] bg-night-raised ring-1 ring-white/10 sm:flex-row">
      <div className="grid h-52 place-items-center bg-white/2 sm:h-auto sm:min-h-56 sm:w-72">
        <div className="h-20 w-44 animate-pulse rounded-full bg-white/6" />
      </div>
      <div className="flex flex-1 flex-col">
        <div className="flex-1 space-y-3 p-6">
          <div className="h-6 w-40 animate-pulse rounded-full bg-white/10" />
          <div className="mt-5 h-16 animate-pulse rounded-2xl bg-white/5" />
        </div>
        <div className="flex items-center justify-between border-t border-white/8 px-6 py-4">
          <div className="space-y-2">
            <div className="h-2.5 w-20 animate-pulse rounded-full bg-white/7" />
            <div className="h-7 w-24 animate-pulse rounded-full bg-white/10" />
          </div>
          <div className="h-12 w-32 animate-pulse rounded-full bg-white/7" />
        </div>
      </div>
    </div>
  )
}
