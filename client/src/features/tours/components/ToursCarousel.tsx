import { useRef } from 'react'
import { FleetCarouselControls } from '../../fleet/components/FleetCarouselControls'
import { useAutoScroll } from '../../fleet/hooks/useAutoScroll'
import { useCarouselScroll } from '../../fleet/hooks/useCarouselScroll'
import type { PublicTour } from '../types/tour'
import { TourCard } from './TourCard'

// Width of one tour card. 100% = the page content width (the row's side padding is not counted),
// so the cards line up exactly with the heading above. The gap between cards is 1.25rem (gap-5).
// Phones: 1 card, with the edge of the next one peeking in.
// Tablets: 2 cards, small laptops: 3 cards, desktops: 4 cards at a time.
const TOUR_CARD_WIDTH =
  'w-[78%] sm:w-[calc((100%-1.25rem)/2)] md:w-[calc((100%-2.5rem)/3)] lg:w-[calc((100%-3.75rem)/4)]'

type ToursCarouselProps = {
  tours: PublicTour[]
  // Unique id of the slider, so two sliders on the same page don't clash
  trackId: string
  // Name read out by screen readers, e.g. "Our tours"
  label: string
}

// Sideways-scrolling slider of tour cards (same behaviour as the fleet carousel).
// It slowly drifts to the left by itself and stops while the visitor uses it (mouse over,
// swipe, keyboard). Visitors can also swipe it or use the arrow buttons.
// The arrows and progress bar only show when the cards don't all fit on screen.
export function ToursCarousel({ tours, trackId, label }: ToursCarouselProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const { trackRef, position, handleScroll, showPreviousCards, showNextCards } = useCarouselScroll(tours.length)
  useAutoScroll(trackRef, rootRef)

  return (
    <div ref={rootRef}>
      {/*
        .fleet-track (index.css) = full screen width, first card lined up with the page content.
        `relative` lets the arrow buttons measure the cards (see getPageScrollTarget).
        `py-14 -my-14` adds room for the card shadow and the card rising on hover,
        without adding space on the page.
      */}
      <ul
        id={trackId}
        ref={trackRef}
        onScroll={handleScroll}
        aria-label={label}
        className="fleet-track relative -my-14 flex gap-4 overflow-x-auto py-14 scrollbar-none sm:gap-5"
      >
        {tours.map((tour) => (
          <li key={tour.id} className={`shrink-0 ${TOUR_CARD_WIDTH}`}>
            <TourCard tour={tour} />
          </li>
        ))}
      </ul>

      {position.hasOverflow && (
        <FleetCarouselControls
          itemCount={tours.length}
          itemName="tours"
          trackId={trackId}
          position={position}
          onPrevious={showPreviousCards}
          onNext={showNextCards}
        />
      )}
    </div>
  )
}
