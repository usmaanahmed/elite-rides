import { PagedSlider } from '../../fleet/components/PagedSlider'
import type { PublicTour } from '../types/tour'
import { TourCard } from './TourCard'

type ToursCarouselProps = {
  tours: PublicTour[]
  // Unique id of the slider, so two sliders on the same page don't clash
  trackId: string
  // Name read out by screen readers, e.g. "Our tours"
  label: string
}

// Slider of tour cards (see PagedSlider for how it moves)
export function ToursCarousel({ tours, trackId, label }: ToursCarouselProps) {
  const cards = tours.map((tour) => <TourCard key={tour.id} tour={tour} />)

  return <PagedSlider cards={cards} itemName="tours" trackId={trackId} label={label} />
}
