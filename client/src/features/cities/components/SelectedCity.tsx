import { Route } from 'lucide-react'
import { CityPhotoPanel } from './CityPhotoPanel'
import { CityRouteCard } from './CityRouteCard'
import type { PublicCity } from '../types/city'

type SelectedCityProps = {
  city: PublicCity
}

// The chosen city: on big screens its photo card is on the left and its routes are on the right.
// On phones the photo card comes first and the routes come under it.
export function SelectedCity({ city }: SelectedCityProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-5">
        {/* key = city id, so the photo card starts again from the first photo when the city changes */}
        <CityPhotoPanel key={city.id} city={city} />
      </div>

      <div className="lg:col-span-7">
        <div className="flex items-end justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">Fixed price routes</p>
            <p className="mt-1 text-xl font-semibold tracking-tight text-white">From {city.name}</p>
          </div>
          <span className="text-sm text-white/50 tabular-nums">{city.routes.length} total</span>
        </div>

        {city.routes.length === 0 ? (
          <div className="mt-6 flex items-start gap-4 rounded-3xl bg-white/[0.03] p-6 ring-1 ring-white/10">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent/15 text-accent-bright">
              <Route aria-hidden="true" className="size-5" strokeWidth={1.75} />
            </span>
            <p className="text-base leading-relaxed text-white/60">
              No routes from {city.name} yet. Call us and we'll arrange your transfer.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {city.routes.map((route) => (
              <CityRouteCard key={route.id} city={city} route={route} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
