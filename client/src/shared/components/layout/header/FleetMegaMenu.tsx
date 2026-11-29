import type { ReactNode } from 'react'
import { usePublicVehicles } from '../../../../features/booking/hooks/usePublicData'
import { FLEET_MENU_INFO } from '../../../constants/navigation'
import { MegaMenuLayout } from './MegaMenuLayout'
import { MenuSliderContent } from './MenuSliderContent'
import { MenuVehicleCard } from './MenuVehicleCard'

type FleetMegaMenuProps = {
  // Closes the menu after a link is clicked
  onLinkClick: () => void
}

// "Fleet" mega menu: a slider with one card per vehicle (photo, name, capacity)
export function FleetMegaMenu({ onLinkClick }: FleetMegaMenuProps) {
  const vehiclesQuery = usePublicVehicles()

  const cards: ReactNode[] = []
  if (vehiclesQuery.data) {
    for (const vehicle of vehiclesQuery.data) {
      cards.push(<MenuVehicleCard key={vehicle.id} vehicle={vehicle} onLinkClick={onLinkClick} />)
    }
  }

  return (
    <MegaMenuLayout info={FLEET_MENU_INFO} onLinkClick={onLinkClick}>
      <MenuSliderContent
        cards={cards}
        isLoading={vehiclesQuery.isPending}
        isError={vehiclesQuery.isError}
        itemName="vehicles"
        trackId="menu-slider-vehicles"
      />
    </MegaMenuLayout>
  )
}
