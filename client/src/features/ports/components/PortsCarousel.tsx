import { PagedSlider } from '../../fleet/components/PagedSlider'
import type { PublicPort } from '../types/port'
import { PortCard } from './PortCard'

type PortsCarouselProps = {
  ports: PublicPort[]
}

// Slider of port cards (see PagedSlider for how it moves)
export function PortsCarousel({ ports }: PortsCarouselProps) {
  const cards = ports.map((port, index) => <PortCard key={port.id} port={port} position={index + 1} />)

  return <PagedSlider cards={cards} itemName="ports" trackId="ports-track" label="Ports we cover" />
}
