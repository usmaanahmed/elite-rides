import { Building2 } from 'lucide-react'
import { useState } from 'react'
import { SectionNotice } from '../../../shared/components/feedback/SectionNotice'
import { usePublicCities } from '../hooks/usePublicCities'
import type { PublicCity } from '../types/city'
import { CitySelector } from './CitySelector'
import { SelectedCity } from './SelectedCity'

// "City to city" section on the home page (the menu's "Cities" link jumps here with /#cities).
// The cities come from the server: the ones the office manages on the admin panel's "Cities" page.
export function CitiesSection() {
  return (
    <section
      id="cities"
      aria-labelledby="cities-heading"
      className="relative isolate overflow-hidden border-t border-white/10 py-24 sm:py-28 lg:py-32"
    >
      {/* Soft glow behind the cards (decoration only) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-40 top-1/4 size-[560px] rounded-full bg-accent/10 blur-[150px]" />
      </div>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-bright">
          <span className="h-px w-8 bg-accent" />
          City to city
        </p>
        <h2
          id="cities-heading"
          className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-white sm:text-5xl lg:text-[3.5rem]"
        >
          City to city, one fixed price.
        </h2>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-white/60">
          Choose your city and your route. The pickup and drop-off are already set, so you only pick a vehicle and add
          your details.
        </p>

        <div className="mt-12">
          <CitiesContent />
        </div>
      </div>
    </section>
  )
}

// Picks what to show under the heading: a placeholder while loading, a message if something
// went wrong or there are no cities, otherwise the city buttons with the chosen city's routes
function CitiesContent() {
  const citiesQuery = usePublicCities()

  if (citiesQuery.isPending) {
    return (
      <div aria-hidden="true" className="space-y-10">
        <div className="h-12 w-72 animate-pulse rounded-full bg-night-raised" />
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="h-[460px] animate-pulse rounded-3xl bg-night-raised lg:col-span-5" />
          <div className="space-y-4 lg:col-span-7">
            <div className="h-48 animate-pulse rounded-3xl bg-night-raised" />
            <div className="h-48 animate-pulse rounded-3xl bg-night-raised" />
          </div>
        </div>
      </div>
    )
  }

  if (citiesQuery.isError) {
    return (
      <SectionNotice
        icon={Building2}
        title="We couldn't load our cities just now"
        message="Please try again in a moment, or give us a call and we'll arrange your city transfer."
        onRetry={() => citiesQuery.refetch()}
      />
    )
  }

  if (citiesQuery.data.length === 0) {
    return (
      <SectionNotice
        icon={Building2}
        title="City transfers on request"
        message="Give us a call with your pickup and drop-off and we'll arrange your journey."
      />
    )
  }

  return <CityChooser cities={citiesQuery.data} />
}

type CityChooserProps = {
  cities: PublicCity[]
}

// The city buttons plus the details of the chosen city (the first city is chosen at the start)
function CityChooser({ cities }: CityChooserProps) {
  const [selectedCityId, setSelectedCityId] = useState(cities[0].id)

  let selectedCity = cities.find((city) => city.id === selectedCityId)
  if (!selectedCity) {
    selectedCity = cities[0]
  }

  return (
    <div className="space-y-10">
      <CitySelector cities={cities} selectedCityId={selectedCity.id} onSelect={setSelectedCityId} />
      <SelectedCity city={selectedCity} />
    </div>
  )
}
