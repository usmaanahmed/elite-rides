type RouteJourneyStopsProps = {
  pickup: string
  dropoff: string
}

// Pick-up (orange ring) above drop-off (white dot), joined by a dashed line, like a small timeline
export function RouteJourneyStops({ pickup, dropoff }: RouteJourneyStopsProps) {
  return (
    <ol className="space-y-5">
      <li className="relative flex gap-4">
        {/* Dashed line from this dot down to the drop-off dot */}
        <span aria-hidden="true" className="absolute -bottom-6 left-[7px] top-5 border-l border-dashed border-white/25" />
        <span aria-hidden="true" className="mt-1 size-[15px] shrink-0 rounded-full border-[3px] border-accent bg-night-raised ring-4 ring-accent/15" />
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">Pick-up</p>
          <p className="mt-1 font-medium leading-snug text-white">{pickup}</p>
        </div>
      </li>
      <li className="flex gap-4">
        <span aria-hidden="true" className="mt-1 size-[15px] shrink-0 rounded-full bg-white ring-4 ring-white/10" />
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">Drop-off</p>
          <p className="mt-1 font-medium leading-snug text-white">{dropoff}</p>
        </div>
      </li>
    </ol>
  )
}
