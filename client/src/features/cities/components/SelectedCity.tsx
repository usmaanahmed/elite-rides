import { MapPin } from 'lucide-react'
import { getFileUrl } from '../../../shared/api/apiUrl'
import { CityRouteCard } from './CityRouteCard'
import type { PublicCity } from '../types/city'

type SelectedCityProps = {
  city: PublicCity
}

// The chosen city: its photos, description, location and the cards of its routes
export function SelectedCity({ city }: SelectedCityProps) {
  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:items-center">
        <div>
          <h3 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">{city.name}</h3>
          <p className="mt-3 flex items-start gap-2 text-sm text-white/60">
            <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent-bright" strokeWidth={1.75} />
            {city.address}
          </p>
          {city.description !== '' && (
            <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-white/65">{city.description}</p>
          )}
        </div>

        {city.imageUrls.length > 0 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {city.imageUrls.map((imageUrl) => (
              <img
                key={imageUrl}
                src={getFileUrl(imageUrl)}
                alt={city.name}
                loading="lazy"
                className="h-44 w-64 shrink-0 rounded-2xl object-cover ring-1 ring-white/10"
              />
            ))}
          </div>
        )}
      </div>

      {city.routes.length === 0 ? (
        <p className="mt-10 text-base text-white/50">No routes from {city.name} yet. Call us and we'll arrange your transfer.</p>
      ) : (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {city.routes.map((route) => (
            <CityRouteCard key={route.id} city={city} route={route} />
          ))}
        </div>
      )}
    </div>
  )
}
