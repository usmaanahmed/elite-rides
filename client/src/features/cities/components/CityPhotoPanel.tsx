import { Building2, Images, MapPin } from 'lucide-react'
import { useState } from 'react'
import { getFileUrl } from '../../../shared/api/apiUrl'
import type { PublicCity } from '../types/city'

type CityPhotoPanelProps = {
  city: PublicCity
}

// Text for the small label on the card, e.g. "3 routes"
function getRoutesText(routeCount: number): string {
  if (routeCount === 1) {
    return '1 route'
  }
  return routeCount + ' routes'
}

// The chosen city as a big card: the city's photo (uploaded on the admin panel's "Cities" page)
// fills the card, with the name, location and description on top of it.
// When the city has more than one photo, small thumbnails at the bottom change the big photo.
// If the office hasn't added a photo yet, a dark map-style panel is shown instead.
export function CityPhotoPanel({ city }: CityPhotoPanelProps) {
  // Which photo is shown big (0 = the first photo)
  const [activePhotoIndex, setActivePhotoIndex] = useState(0)

  const hasPhotos = city.imageUrls.length > 0
  const hasManyPhotos = city.imageUrls.length > 1

  let activePhotoUrl = ''
  if (hasPhotos) {
    activePhotoUrl = city.imageUrls[activePhotoIndex] || city.imageUrls[0]
  }

  return (
    <div className="group relative isolate flex h-full min-h-[460px] flex-col overflow-hidden rounded-3xl bg-night-raised shadow-[0_24px_60px_-32px_rgba(0,0,0,0.9)] ring-1 ring-white/10">
      {hasPhotos ? (
        <img
          key={activePhotoUrl}
          src={getFileUrl(activePhotoUrl)}
          alt={'Photo of ' + city.name}
          decoding="async"
          className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-1200 ease-out group-hover:scale-105"
        />
      ) : (
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-night-raised">
          <div className="map-grid absolute inset-0" />
          <div className="absolute left-1/2 top-[38%] size-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/15 blur-[90px]" />
          <Building2
            className="absolute left-1/2 top-[38%] size-24 -translate-x-1/2 -translate-y-1/2 text-white/12"
            strokeWidth={1}
          />
        </div>
      )}

      {/* Dark fade from the bottom keeps the white text readable on any photo */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-night via-night/65 via-45% to-night/10"
      />

      {/* Top of the card: number of routes and number of photos */}
      <div className="flex items-center justify-between gap-3 p-5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-night/45 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/85 ring-1 ring-white/15 backdrop-blur-md">
          <Building2 aria-hidden="true" className="size-3 text-accent-bright" strokeWidth={2} />
          {getRoutesText(city.routes.length)}
        </span>
        {hasManyPhotos && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-night/45 px-3 py-1 text-[11px] font-semibold text-white/85 ring-1 ring-white/15 backdrop-blur-md tabular-nums">
            <Images aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
            {activePhotoIndex + 1} / {city.imageUrls.length}
          </span>
        )}
      </div>

      {/* Bottom of the card (mt-auto pushes it down): name, location, description and thumbnails */}
      <div className="mt-auto p-5 sm:p-6">
        <h3 className="text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">{city.name}</h3>
        <p className="mt-2 flex items-start gap-2 text-sm text-white/70">
          <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent-bright" strokeWidth={1.75} />
          {city.address}
        </p>

        {city.description !== '' && (
          <p className="mt-4 line-clamp-4 whitespace-pre-line text-sm leading-relaxed text-white/70">
            {city.description}
          </p>
        )}

        {hasManyPhotos && (
          <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
            {city.imageUrls.map((imageUrl, index) => {
              const isActive = index === activePhotoIndex

              let thumbnailClasses = 'opacity-60 ring-white/20 hover:opacity-100'
              if (isActive) {
                thumbnailClasses = 'opacity-100 ring-accent'
              }

              return (
                <button
                  key={imageUrl}
                  type="button"
                  onClick={() => setActivePhotoIndex(index)}
                  aria-label={'Show photo ' + (index + 1) + ' of ' + city.name}
                  aria-pressed={isActive}
                  className={`size-14 shrink-0 overflow-hidden rounded-xl ring-2 transition focus-visible:outline-none focus-visible:ring-accent ${thumbnailClasses}`}
                >
                  <img src={getFileUrl(imageUrl)} alt="" loading="lazy" className="h-full w-full object-cover" />
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
