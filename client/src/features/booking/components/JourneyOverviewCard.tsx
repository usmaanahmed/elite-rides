import { CalendarDays, Clock3, Luggage, PenLine, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import type { JourneyDetails } from '../types/journey'
import { formatDisplayDate } from '../utils/formatDisplayDate'
import { getTripLabel } from '../utils/getTripLabel'

type JourneyOverviewCardProps = {
  journey: JourneyDetails
  // Miles from the quote (not shown for hourly hire or before the quote has loaded)
  distanceMiles?: number
}

// Dark card on the vehicle step with the journey the customer entered, and a link back to change it
export function JourneyOverviewCard({ journey, distanceMiles }: JourneyOverviewCardProps) {
  let showDistance = false
  if (distanceMiles !== undefined && distanceMiles > 0) {
    showDistance = true
  }

  return (
    <section className="relative overflow-hidden rounded-[28px] bg-night-raised p-5 ring-1 ring-white/10 sm:p-6">
      {/* Faint orange glow in the top corner */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-accent/15 blur-3xl"
      />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent-bright">Your journey</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-base font-semibold text-white">
            {getTripLabel(journey)}
            {showDistance && <span className="text-sm font-medium text-white/50">· {distanceMiles} miles</span>}
          </p>
        </div>
        <Link
          to="/#quote"
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-white/15 px-3 text-xs font-semibold text-white/85 transition hover:border-white/35 hover:text-white"
        >
          <PenLine className="size-3.5" strokeWidth={2} />
          Edit
        </Link>
      </div>

      <JourneyStops pickup={journey.pickup} via={journey.via} dropoff={journey.dropoff} />

      <div className="relative mt-5 grid grid-cols-2 gap-2">
        <OverviewDetail icon={CalendarDays} label="Date" value={formatDisplayDate(journey.pickupDate)} />
        <OverviewDetail icon={Clock3} label="Time" value={journey.pickupTime} />
        <OverviewDetail icon={Users} label="Passengers" value={String(journey.passengers)} />
        <OverviewDetail icon={Luggage} label="Bags" value={String(journey.luggage)} />
      </div>

      {journey.tripType === 'return' && (
        <p className="relative mt-3 rounded-2xl bg-white/4 px-4 py-3 text-sm text-white/80 ring-1 ring-white/6">
          <span className="font-semibold text-white">Return:</span> {formatDisplayDate(journey.returnDate)} at{' '}
          {journey.returnTime}
        </p>
      )}
    </section>
  )
}

type JourneyStopsProps = {
  pickup: string
  via: string[]
  // "" for hourly hire (no drop-off)
  dropoff: string
}

// The places in order on a dashed line: orange ring = pickup, small dot = stop, white square = drop-off
function JourneyStops({ pickup, via, dropoff }: JourneyStopsProps) {
  return (
    <ol className="relative mt-5 space-y-4">
      <JourneyStop label="Pick-up" address={pickup} markerClasses="size-3 rounded-full border-[3px] border-accent bg-night-raised" showLine={via.length > 0 || dropoff !== ''} />
      {via.map((stop, index) => (
        <JourneyStop key={index} label="Stop" address={stop} markerClasses="size-2 rounded-full bg-white/40" showLine={true} />
      ))}
      {dropoff && (
        <JourneyStop label="Drop-off" address={dropoff} markerClasses="size-3 rounded-[3px] bg-white" showLine={false} />
      )}
    </ol>
  )
}

type JourneyStopProps = {
  label: string
  address: string
  markerClasses: string
  // true = draw the dashed line down to the next place
  showLine: boolean
}

// One place on the route, e.g. "Pick-up / Heathrow Terminal 5"
function JourneyStop({ label, address, markerClasses, showLine }: JourneyStopProps) {
  return (
    <li className="relative pl-7">
      {showLine && (
        <span aria-hidden="true" className="absolute -bottom-4 left-[5px] top-5 border-l-2 border-dashed border-white/15" />
      )}
      {/* Marker, centred on the line */}
      <span aria-hidden="true" className="absolute left-1.5 top-2 grid size-0 place-items-center">
        <span className={`block shrink-0 ${markerClasses}`} />
      </span>
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">{label}</p>
      <p className="mt-0.5 text-sm font-medium leading-snug text-white">{address}</p>
    </li>
  )
}

type OverviewDetailProps = {
  icon: LucideIcon
  label: string
  value: string
}

// One small box in the details grid, e.g. "Date / Sun 15 Nov 2026"
function OverviewDetail({ icon, label, value }: OverviewDetailProps) {
  const Icon = icon

  return (
    <div className="rounded-2xl bg-white/4 px-3.5 py-3 ring-1 ring-white/6">
      <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/45">
        <Icon className="size-3.5" strokeWidth={2} />
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold tabular-nums text-white">{value}</p>
    </div>
  )
}
