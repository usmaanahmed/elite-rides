import { ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router'
import { ROUTES } from '../../../shared/constants/routes'
import { BookingAssurances } from '../components/BookingAssurances'
import { BookingPageLayout } from '../components/BookingPageLayout'
import { JourneyOverviewCard } from '../components/JourneyOverviewCard'
import { MissingJourneyNotice } from '../components/MissingJourneyNotice'
import { VehicleCardSkeleton } from '../components/VehicleCardSkeleton'
import { VehicleHelpCard } from '../components/VehicleHelpCard'
import { VehicleOptionCard } from '../components/VehicleOptionCard'
import { useJourneyQuote, usePublicVehicles } from '../hooks/usePublicData'
import type { PublicVehicle, QuoteRequest, VehicleQuote } from '../types/publicApi'
import { loadBookingDraft, saveChosenVehicle } from '../utils/bookingDraftStorage'
import { buildQuoteRequest, NO_EXTRAS } from '../utils/buildQuoteRequest'
import { findCheapestVehicleId } from '../utils/findCheapestVehicleId'
import { getFareLabel } from '../utils/getFareLabel'

const PAGE_SUBTITLE =
  'Fixed fares for your journey, with no surprises. Every vehicle comes with a licensed, professional chauffeur.'

// "Choose your vehicle" with the last word in the orange serif style used across the site
const PAGE_TITLE = (
  <>
    Choose your{' '}
    <span className="bg-linear-to-r from-accent-bright to-accent bg-clip-text pr-1 font-display text-[1.12em] font-normal italic tracking-normal text-transparent">
      vehicle
    </span>
  </>
)

// Step 2: the price of every vehicle for the customer's journey
export function ChooseVehiclePage() {
  const navigate = useNavigate()
  const draft = loadBookingDraft()

  // Price every vehicle (no extras or coupon yet; those come on the next step)
  let quoteRequest: QuoteRequest | null = null
  if (draft) {
    quoteRequest = buildQuoteRequest(draft.journey, NO_EXTRAS, '', '')
  }
  const quoteQuery = useJourneyQuote(quoteRequest)
  const vehiclesQuery = usePublicVehicles()

  if (!draft) {
    return (
      <BookingPageLayout title={PAGE_TITLE} currentStep={2}>
        <MissingJourneyNotice message="Tell us about your journey first, then we'll show you the prices." />
      </BookingPageLayout>
    )
  }

  const journey = draft.journey
  const fareLabel = getFareLabel(journey)

  function findVehicle(vehicleId: string): PublicVehicle | undefined {
    if (!vehiclesQuery.data) {
      return undefined
    }
    return vehiclesQuery.data.find((vehicle) => vehicle.id === vehicleId)
  }

  // Why a vehicle can't be chosen: the server's reason, or not enough luggage space
  function getUnavailableReason(vehicleQuote: VehicleQuote): string {
    if (!vehicleQuote.available) {
      return vehicleQuote.unavailableReason
    }
    const vehicle = findVehicle(vehicleQuote.vehicleId)
    if (vehicle && journey.luggage > vehicle.luggageCapacity) {
      return `This vehicle takes up to ${vehicle.luggageCapacity} large bags`
    }
    return ''
  }

  function handleSelect(vehicleId: string): void {
    saveChosenVehicle(vehicleId)
    navigate(ROUTES.bookingDetails)
  }

  // Works out what the vehicle list should show
  function renderVehicles() {
    if (quoteQuery.isPending) {
      return (
        <div className="space-y-5">
          <VehicleCardSkeleton />
          <VehicleCardSkeleton />
          <VehicleCardSkeleton />
        </div>
      )
    }

    if (quoteQuery.isError) {
      return (
        <div className="rounded-[28px] bg-night-raised p-6 ring-1 ring-white/10">
          <p className="font-semibold text-white">We couldn't price this journey</p>
          <p className="mt-1 text-sm text-white/55">{quoteQuery.error.message}</p>
          <button
            type="button"
            onClick={() => quoteQuery.refetch()}
            className="mt-4 inline-flex h-11 items-center rounded-full border border-white/15 px-5 text-sm font-semibold text-white transition hover:border-white/35"
          >
            Try again
          </button>
        </div>
      )
    }

    // Vehicles that can be booked first, the rest after
    const availableQuotes: VehicleQuote[] = []
    const unavailableQuotes: VehicleQuote[] = []
    for (const vehicleQuote of quoteQuery.data.vehicles) {
      if (getUnavailableReason(vehicleQuote) === '') {
        availableQuotes.push(vehicleQuote)
      } else {
        unavailableQuotes.push(vehicleQuote)
      }
    }
    const sortedQuotes = [...availableQuotes, ...unavailableQuotes]

    if (sortedQuotes.length === 0) {
      return (
        <div className="rounded-[28px] bg-night-raised p-6 text-sm text-white/75 ring-1 ring-white/10">
          No vehicles are available right now. Please call us and we'll be happy to help.
        </div>
      )
    }

    // The "Best value" tag only makes sense when there is more than one vehicle to compare
    let bestValueId = ''
    if (availableQuotes.length > 1) {
      bestValueId = findCheapestVehicleId(availableQuotes)
    }

    let countLabel = `${availableQuotes.length} vehicles available`
    if (availableQuotes.length === 1) {
      countLabel = '1 vehicle available'
    }

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">{countLabel}</p>
          <p className="flex items-center gap-1.5 text-xs text-white/50">
            <ShieldCheck className="size-3.5 text-accent-bright" strokeWidth={2} />
            Price fixed when you book
          </p>
        </div>

        {sortedQuotes.map((vehicleQuote, index) => {
          return (
            // Cards rise in one after another
            <div
              key={vehicleQuote.vehicleId}
              className="motion-safe:animate-rise-in"
              style={{ animationDelay: `${index * 70}ms` }}
            >
              <VehicleOptionCard
                vehicle={findVehicle(vehicleQuote.vehicleId)}
                vehicleName={vehicleQuote.vehicleName}
                price={vehicleQuote.total}
                fareLabel={fareLabel}
                isBestValue={vehicleQuote.vehicleId === bestValueId}
                unavailableReason={getUnavailableReason(vehicleQuote)}
                onSelect={() => handleSelect(vehicleQuote.vehicleId)}
              />
            </div>
          )
        })}

        <VehicleHelpCard />
      </div>
    )
  }

  return (
    <BookingPageLayout title={PAGE_TITLE} subtitle={PAGE_SUBTITLE} currentStep={2}>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start lg:gap-8">
        <div className="order-2 lg:order-1">{renderVehicles()}</div>
        <div className="order-1 space-y-4 lg:sticky lg:top-6 lg:order-2">
          <JourneyOverviewCard journey={journey} distanceMiles={quoteQuery.data?.distanceMiles} />
          <div className="hidden lg:block">
            <BookingAssurances />
          </div>
        </div>
      </div>
    </BookingPageLayout>
  )
}
