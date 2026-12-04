import { Building2 } from 'lucide-react'
import { getFileUrl } from '../../../shared/api/apiUrl'
import type { PublicCity } from '../types/city'

type CitySelectorProps = {
  cities: PublicCity[]
  selectedCityId: string
  onSelect: (cityId: string) => void
}

// A row of buttons, one per city (small photo and name). The chosen city's routes show below.
export function CitySelector({ cities, selectedCityId, onSelect }: CitySelectorProps) {
  return (
    <div role="tablist" aria-label="Cities" className="flex flex-wrap gap-3">
      {cities.map((city) => {
        const isSelected = city.id === selectedCityId

        let buttonClasses = 'bg-white/5 text-white/75 ring-white/10 hover:bg-white/10 hover:text-white'
        if (isSelected) {
          buttonClasses = 'bg-accent text-white ring-accent'
        }

        return (
          <button
            key={city.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onSelect(city.id)}
            className={`inline-flex h-12 items-center gap-3 rounded-full pl-2 pr-5 text-sm font-semibold ring-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${buttonClasses}`}
          >
            {city.imageUrls.length > 0 ? (
              <img src={getFileUrl(city.imageUrls[0])} alt="" className="size-8 rounded-full object-cover" />
            ) : (
              <span className="grid size-8 place-items-center rounded-full bg-black/20">
                <Building2 aria-hidden="true" className="size-4" strokeWidth={1.75} />
              </span>
            )}
            {city.name}
          </button>
        )
      })}
    </div>
  )
}
