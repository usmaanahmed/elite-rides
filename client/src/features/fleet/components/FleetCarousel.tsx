import type { PublicVehicle } from '../../booking/types/publicApi'
import { FleetCard } from './FleetCard'
import { PagedSlider } from './PagedSlider'

type FleetCarouselProps = {
  // Already sorted by the office (display order on the "Vehicles & Mileage Setting" page)
  vehicles: PublicVehicle[]
}

// Slider of vehicle cards (see PagedSlider for how it moves)
export function FleetCarousel({ vehicles }: FleetCarouselProps) {
  const cards = vehicles.map((vehicle) => <FleetCard key={vehicle.id} vehicle={vehicle} />)

  return <PagedSlider cards={cards} itemName="vehicles" trackId="fleet-track" label="Our vehicles" />
}
