// Grey pulsing placeholders in the shape of the thank-you page, shown while the booking loads
export function ConfirmationSkeleton() {
  return (
    <div className="motion-safe:animate-pulse" aria-label="Loading your booking">
      <div className="mx-auto flex max-w-2xl flex-col items-center">
        <div className="size-20 rounded-full bg-white/10" />
        <div className="mt-8 h-10 w-72 rounded-xl bg-white/10" />
        <div className="mt-4 h-5 w-56 rounded-lg bg-white/[0.07]" />
        <div className="mt-8 h-16 w-64 rounded-2xl bg-white/[0.07]" />
      </div>
      <div className="mx-auto mt-14 grid max-w-5xl gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="h-[520px] rounded-[28px] bg-white/[0.06]" />
        <div className="h-80 rounded-[28px] bg-white/[0.06]" />
      </div>
    </div>
  )
}
