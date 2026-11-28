import { PagedSlider } from '../../fleet/components/PagedSlider'
import type { PublicStation } from '../types/station'
import { StationCard } from './StationCard'

type StationsCarouselProps = {
  stations: PublicStation[]
}

// Slider of station cards (see PagedSlider for how it moves)
export function StationsCarousel({ stations }: StationsCarouselProps) {
  const cards = stations.map((station, index) => (
    <StationCard key={station.id} station={station} position={index + 1} />
  ))

  return <PagedSlider cards={cards} itemName="stations" trackId="stations-track" label="Stations we cover" />
}
