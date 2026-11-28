import { MapPinned } from 'lucide-react'
import { SectionNotice } from '../../../shared/components/feedback/SectionNotice'
import { usePublicTours } from '../hooks/usePublicTours'
import type { PublicTour } from '../types/tour'
import { ToursCarousel } from './ToursCarousel'

// Page-width box with the page's side padding (the slider itself runs the full screen width)
const containerClasses = 'mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8'

// Keeps only the tours with the given pricing type
function filterToursByPricing(tours: PublicTour[], pricingType: 'per_vehicle' | 'fixed'): PublicTour[] {
  const matchingTours: PublicTour[] = []
  for (const tour of tours) {
    if (tour.pricingType === pricingType) {
      matchingTours.push(tour)
    }
  }
  return matchingTours
}

// "Tours" section on the home page (the menu's "Tours" link jumps here with /#tours).
// It shows the tours that have a separate price for each vehicle.
// The tours come from the server: the ones the office manages on the admin panel's "Tours" page.
// The section stays hidden while loading and when there are no tours, so the page has no empty gap.
export function ToursSection() {
  const toursQuery = usePublicTours()

  function retryLoading(): void {
    toursQuery.refetch()
  }

  if (toursQuery.isPending) {
    return null
  }

  if (toursQuery.isError) {
    return (
      <ToursFrame
        id="tours"
        eyebrow="Elite tours"
        heading="See more, worry less."
        intro="Choose a tour, pick your vehicle and the day. One fixed price covers your Elite for the whole tour."
      >
        <div className={containerClasses}>
          <SectionNotice
            icon={MapPinned}
            title="We couldn't load our tours just now"
            message="Please try again in a moment, or give us a call and we'll arrange your tour."
            onRetry={retryLoading}
          />
        </div>
      </ToursFrame>
    )
  }

  const perVehicleTours = filterToursByPricing(toursQuery.data, 'per_vehicle')
  if (perVehicleTours.length === 0) {
    return null
  }

  return (
    <ToursFrame
      id="tours"
      eyebrow="Elite tours"
      heading="See more, worry less."
      intro="Choose a tour, pick your vehicle and the day. The price depends on the vehicle you choose."
    >
      <ToursCarousel tours={perVehicleTours} trackId="tours-track" label="Our tours" />
    </ToursFrame>
  )
}

// "Fixed price tours" section on the home page: tours with one price for every vehicle.
// It has its own slider and stays hidden when there are no fixed price tours.
export function FixedPriceToursSection() {
  const toursQuery = usePublicTours()

  if (toursQuery.isPending || toursQuery.isError) {
    return null
  }

  const fixedPriceTours = filterToursByPricing(toursQuery.data, 'fixed')
  if (fixedPriceTours.length === 0) {
    return null
  }

  return (
    <ToursFrame
      id="fixed-price-tours"
      eyebrow="Fixed price tours"
      heading="One price. Any vehicle."
      intro="These tours have a single fixed price, so you pay the same whichever vehicle you choose."
    >
      <ToursCarousel tours={fixedPriceTours} trackId="fixed-price-tours-track" label="Our fixed price tours" />
    </ToursFrame>
  )
}

type ToursFrameProps = {
  // Id of the section (also used for the heading id and for links like /#tours)
  id: string
  eyebrow: string
  heading: string
  intro: string
  children: React.ReactNode
}

// The section itself: soft background glow, the heading and the content below it
function ToursFrame({ id, eyebrow, heading, intro, children }: ToursFrameProps) {
  const headingId = `${id}-heading`

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="relative isolate overflow-hidden border-t border-white/10 py-24 sm:py-28 lg:py-32"
    >
      {/* Soft glows behind the cards (decoration only) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-56 top-1/4 size-[620px] rounded-full bg-dusk/10 blur-[150px]" />
        <div className="absolute -right-40 bottom-0 size-[520px] rounded-full bg-accent/10 blur-[150px]" />
      </div>

      <div className={containerClasses}>
        <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16">
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-bright">
              <span className="h-px w-8 bg-accent" />
              {eyebrow}
            </p>
            <h2
              id={headingId}
              className="mt-5 max-w-2xl text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-white sm:text-5xl lg:text-6xl"
            >
              {heading}
            </h2>
          </div>

          <p className="max-w-md text-base leading-relaxed text-white/60 lg:pb-2">{intro}</p>
        </div>
      </div>

      {/* Full width, so the slider can run to the screen edges */}
      <div className="mt-14 lg:mt-16">{children}</div>
    </section>
  )
}
