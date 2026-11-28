import { FLEET_CARD_WIDTH } from '../../fleet/constants/fleetCarousel'
import { FleetCarouselControls } from '../../fleet/components/FleetCarouselControls'
import { useCarouselScroll } from '../../fleet/hooks/useCarouselScroll'
import type { PublicPort } from '../types/port'
import { PortCard } from './PortCard'

type PortsCarouselProps = {
  ports: PublicPort[]
}

// Sideways-scrolling row of port cards. Same behaviour as the fleet carousel (swipe or
// use the arrow buttons), but without the automatic drifting. The arrows and progress bar
// only show when the cards don't all fit on screen.
// `.fleet-track` (index.css) = full screen width, first card lined up with the page content.
export function PortsCarousel({ ports }: PortsCarouselProps) {
  const { trackRef, position, handleScroll, showPreviousCards, showNextCards } = useCarouselScroll(ports.length)

  return (
    <div>
      <ul
        id="ports-track"
        ref={trackRef}
        onScroll={handleScroll}
        aria-label="Ports we cover"
        className="fleet-track relative flex items-stretch gap-4 overflow-x-auto scrollbar-none sm:gap-5"
      >
        {ports.map((port, index) => (
          <li key={port.id} className={`shrink-0 ${FLEET_CARD_WIDTH}`}>
            <PortCard port={port} position={index + 1} />
          </li>
        ))}
      </ul>

      {position.hasOverflow && (
        <FleetCarouselControls
          itemCount={ports.length}
          itemName="ports"
          trackId="ports-track"
          position={position}
          onPrevious={showPreviousCards}
          onNext={showNextCards}
        />
      )}
    </div>
  )
}
