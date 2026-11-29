import { Briefcase, Luggage, Users } from 'lucide-react'
import type { PublicVehicle } from '../../../../features/booking/types/publicApi'
import { useTrimmedImage } from '../../../../features/fleet/hooks/useTrimmedImage'
import { getFileUrl } from '../../../api/apiUrl'

type MenuVehicleCardProps = {
  vehicle: PublicVehicle
  // Closes the menu after the card is clicked
  onLinkClick: () => void
}

// One vehicle in the "Fleet" mega menu slider: the vehicle photo under a soft spotlight, its name and capacity.
// Same size as the photo cards (4:3). Vehicles have no page of their own, so the card links to the quote form.
export function MenuVehicleCard({ vehicle, onLinkClick }: MenuVehicleCardProps) {
  const originalImageUrl = getFileUrl(vehicle.imageUrl)
  // Same trimmed photo as the fleet section (no empty space around the vehicle). React Query trims it only once.
  const trimmedImage = useTrimmedImage(originalImageUrl)

  let imageUrl = originalImageUrl
  if (trimmedImage.data) {
    imageUrl = trimmedImage.data
  }

  // Keep the photo hidden while it is being trimmed, so it doesn't jump into place afterwards
  let imageVisibility = 'opacity-100'
  if (trimmedImage.isPending) {
    imageVisibility = 'opacity-0'
  }

  return (
    <a
      href="/#quote"
      onClick={onLinkClick}
      draggable={false}
      className="group relative flex aspect-4/3 flex-col overflow-hidden rounded-2xl bg-white/3 p-4 ring-1 ring-white/10 transition duration-300 hover:bg-white/5 hover:ring-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      {/* Soft white spotlight above the vehicle, and an orange glow that fades in on hover */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-2/3 bg-[radial-gradient(ellipse_70%_60%_at_50%_0%,rgba(255,255,255,0.08),transparent_70%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-2/3 bg-[radial-gradient(ellipse_60%_55%_at_50%_0%,rgba(252,98,3,0.22),transparent_70%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      {/* Vehicle photo, standing on the bottom edge of the space above the text */}
      <div className="relative min-h-0 flex-1">
        <img
          src={imageUrl}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          className={`absolute inset-0 h-full w-full object-contain object-bottom drop-shadow-[0_10px_6px_rgba(0,0,0,0.55)] transition duration-500 ease-out group-hover:scale-[1.05] ${imageVisibility}`}
        />
      </div>

      <p className="relative mt-3 truncate text-base font-semibold text-white">
        {vehicle.name}
        <span className="sr-only"> – get a quote</span>
      </p>
      <p className="relative mt-1 flex items-center gap-3 text-xs text-white/55">
        <span className="inline-flex items-center gap-1">
          <Users className="size-3.5 text-accent" strokeWidth={1.75} />
          {vehicle.passengerCapacity}
        </span>
        <span className="inline-flex items-center gap-1">
          <Luggage className="size-3.5 text-accent" strokeWidth={1.75} />
          {vehicle.luggageCapacity}
        </span>
        <span className="inline-flex items-center gap-1">
          <Briefcase className="size-3.5 text-accent" strokeWidth={1.75} />
          {vehicle.handLuggageCapacity}
        </span>
      </p>
    </a>
  )
}
