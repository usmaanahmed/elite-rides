import { ArrowRight, CarFront, CircleSlash, Phone, Sparkles } from 'lucide-react'
import { getFileUrl } from '../../../shared/api/apiUrl'
import { COMPANY } from '../../../shared/constants/company'
import { formatMoney } from '../../../shared/utils/formatMoney'
import type { PublicVehicle } from '../types/publicApi'
import { VehicleCapacityList } from './VehicleCapacityList'

type VehicleOptionCardProps = {
  // Photo, seats and luggage space (may be missing while vehicles load)
  vehicle: PublicVehicle | undefined
  vehicleName: string
  price: number
  // What the price covers, e.g. "One-way fare"
  fareLabel: string
  // true = the cheapest vehicle that can be booked (gets a "Best value" tag)
  isBestValue: boolean
  // Why this vehicle can't be chosen ("" = it can)
  unavailableReason: string
  onSelect: () => void
}

// One vehicle in the list on step 2: a dark card with the car under a soft spotlight,
// its name and capacity, and at the bottom either the fare + "Select" button or why it can't be booked
export function VehicleOptionCard({
  vehicle,
  vehicleName,
  price,
  fareLabel,
  isBestValue,
  unavailableReason,
  onSelect,
}: VehicleOptionCardProps) {
  const isAvailable = unavailableReason === ''

  // Bookable cards lift a little and glow orange on hover; the others are slightly faded
  let cardClasses = 'opacity-75'
  if (isAvailable) {
    cardClasses = 'hover:-translate-y-1 hover:ring-white/20 hover:shadow-[0_40px_80px_-40px_rgba(252,98,3,0.5)]'
  }

  let imageUrl = ''
  if (vehicle && vehicle.imageUrl) {
    imageUrl = getFileUrl(vehicle.imageUrl)
  }

  return (
    <article
      className={`group relative isolate flex flex-col overflow-hidden rounded-[28px] bg-night-raised shadow-[0_30px_70px_-40px_rgba(0,0,0,0.9)] ring-1 ring-white/10 transition duration-500 ease-out sm:flex-row ${cardClasses}`}
    >
      {/* Thin light line along the top edge, like the edge of glass */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-white/25 to-transparent"
      />

      <VehicleStage imageUrl={imageUrl} vehicleName={vehicleName} isAvailable={isAvailable} isBestValue={isBestValue} />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex-1 px-5 pb-5 pt-5 sm:px-6 sm:pt-6">
          <h3 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">{vehicleName}</h3>
          {vehicle && vehicle.description && (
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-white/55">{vehicle.description}</p>
          )}
          {vehicle && <VehicleCapacityList vehicle={vehicle} />}
        </div>

        {isAvailable ? (
          <VehiclePriceBar vehicleName={vehicleName} price={price} fareLabel={fareLabel} onSelect={onSelect} />
        ) : (
          <VehicleUnavailableBar reason={unavailableReason} />
        )}
      </div>
    </article>
  )
}

type VehicleStageProps = {
  // "" = no photo, show a car icon instead
  imageUrl: string
  vehicleName: string
  isAvailable: boolean
  isBestValue: boolean
}

// Left side of the card: the car photo on a dark "stage" with a spotlight and a floor shadow
function VehicleStage({ imageUrl, vehicleName, isAvailable, isBestValue }: VehicleStageProps) {
  // Unavailable vehicles get a faded, grey photo
  let imageClasses =
    'h-full w-full object-contain drop-shadow-[0_18px_22px_rgba(0,0,0,0.55)] transition-transform duration-700 ease-out group-hover:scale-[1.04]'
  if (!isAvailable) {
    imageClasses = 'h-full w-full object-contain opacity-40 grayscale'
  }

  return (
    <div className="relative grid h-52 shrink-0 place-items-center overflow-hidden border-b border-white/6 bg-white/2 px-6 sm:h-auto sm:min-h-56 sm:w-72 sm:border-b-0 sm:border-r">
      {/* Soft white spotlight behind the car */}
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_40%,rgba(255,255,255,0.09),transparent_70%)]"
      />
      {/* Orange glow that fades in on hover */}
      {isAvailable && (
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_65%,rgba(252,98,3,0.2),transparent_70%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
      )}
      {/* Shadow on the "floor" under the car */}
      <span aria-hidden="true" className="absolute inset-x-12 bottom-9 h-5 rounded-[50%] bg-black/70 blur-lg" />

      <div className="relative z-10 grid h-32 w-full place-items-center sm:h-36">
        {imageUrl ? (
          <img src={imageUrl} alt={vehicleName} className={imageClasses} />
        ) : (
          <CarFront className="size-14 text-white/25" strokeWidth={1.25} />
        )}
      </div>

      {isBestValue && (
        <span className="absolute left-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-accent-bright ring-1 ring-accent/35 backdrop-blur">
          <Sparkles className="size-3" strokeWidth={2.25} />
          Best value
        </span>
      )}
    </div>
  )
}

type VehiclePriceBarProps = {
  vehicleName: string
  price: number
  fareLabel: string
  onSelect: () => void
}

// Bottom of a bookable card: the fixed fare on the left and the "Select" button on the right
function VehiclePriceBar({ vehicleName, price, fareLabel, onSelect }: VehiclePriceBarProps) {
  // "£59.50" -> "£59" big and ".50" small, the way premium price tags are shown
  const priceText = formatMoney(price)
  const pointIndex = priceText.indexOf('.')
  const pounds = priceText.slice(0, pointIndex)
  const pence = priceText.slice(pointIndex)

  return (
    <div className="flex items-center justify-between gap-4 border-t border-white/8 px-5 py-4 sm:px-6">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">{fareLabel}</p>
        <p className="mt-0.5 text-white tabular-nums">
          <span className="text-3xl font-semibold tracking-tight">{pounds}</span>
          <span className="text-base font-semibold text-white/60">{pence}</span>
        </p>
      </div>
      <button
        type="button"
        onClick={onSelect}
        aria-label={`Select ${vehicleName} for ${priceText}`}
        className="group/select inline-flex h-12 shrink-0 items-center gap-3 rounded-full bg-accent pl-6 pr-1.5 text-sm font-semibold text-white shadow-[0_14px_30px_-12px_rgba(252,98,3,0.85)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/35"
      >
        Select
        <span className="grid size-9 place-items-center rounded-full bg-white/15 transition-transform group-hover/select:translate-x-0.5">
          <ArrowRight className="size-4" strokeWidth={2.25} />
        </span>
      </button>
    </div>
  )
}

type VehicleUnavailableBarProps = {
  reason: string
}

// Bottom of a card that can't be booked online: the reason and a button to call the office
function VehicleUnavailableBar({ reason }: VehicleUnavailableBarProps) {
  return (
    <div className="flex flex-col gap-3 border-t border-white/8 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div className="flex items-start gap-2.5">
        <CircleSlash className="mt-0.5 size-4 shrink-0 text-white/40" strokeWidth={2} />
        <div>
          <p className="text-sm font-semibold text-white/80">Not available online</p>
          <p className="text-sm leading-snug text-white/50">{reason}</p>
        </div>
      </div>
      <a
        href={COMPANY.phoneLink}
        className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-white/15 px-4 text-sm font-semibold text-white transition hover:border-accent/60 hover:text-accent-bright"
      >
        <Phone className="size-3.5" strokeWidth={2} />
        Call to book
      </a>
    </div>
  )
}
