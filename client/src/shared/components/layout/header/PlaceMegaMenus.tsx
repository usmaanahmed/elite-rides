import type { ReactNode } from 'react'
import { usePublicAirports } from '../../../../features/airports/hooks/usePublicAirports'
import { buildAirportLink } from '../../../../features/airports/utils/buildAirportLink'
import { buildAirportMenuPlaces } from '../../../../features/airports/utils/buildAirportMenuPlaces'
import { usePublicPorts } from '../../../../features/ports/hooks/usePublicPorts'
import { buildPortMenuPlaces } from '../../../../features/ports/utils/buildPortMenuPlaces'
import { buildPortLink } from '../../../../features/ports/utils/buildPortLink'
import { usePublicStations } from '../../../../features/stations/hooks/usePublicStations'
import { buildStationMenuPlaces } from '../../../../features/stations/utils/buildStationMenuPlaces'
import { buildStationLink } from '../../../../features/stations/utils/buildStationLink'
import { getFileUrl } from '../../../api/apiUrl'
import { AIRPORTS_MENU_INFO, PORTS_MENU_INFO, STATIONS_MENU_INFO } from '../../../constants/navigation'
import type { MegaMenuInfo, MenuPlace } from '../../../types/navigation'
import { getLowestPriceText } from './getLowestPrice'
import { MegaMenuLayout } from './MegaMenuLayout'
import { MenuPhotoCard } from './MenuPhotoCard'
import { MenuSliderContent } from './MenuSliderContent'

type PlaceMegaMenuProps = {
  info: MegaMenuInfo
  places: MenuPlace[] | undefined
  isLoading: boolean
  isError: boolean
  // What the places are called ("airports"), and how to build the link to one place's page
  itemName: string
  buildLink: (placeId: string) => string
  onLinkClick: () => void
}

// The first photo of a place as a full URL, or '' when it has no photos yet
function getFirstPhotoUrl(place: MenuPlace): string {
  if (place.imageUrls.length === 0) {
    return ''
  }
  return getFileUrl(place.imageUrls[0])
}

// Mega menu for one kind of place (airports, stations or ports): a slider with
// one photo card per place (name, address, lowest price), linking to the place's own page
function PlaceMegaMenu({ info, places, isLoading, isError, itemName, buildLink, onLinkClick }: PlaceMegaMenuProps) {
  const cards: ReactNode[] = []
  if (places) {
    for (const place of places) {
      cards.push(
        <MenuPhotoCard
          key={place.id}
          href={buildLink(place.id)}
          title={place.name}
          subtitle={place.address}
          eyebrow=""
          badge={getLowestPriceText(place.vehicles)}
          imageUrl={getFirstPhotoUrl(place)}
          fallbackIcon={info.icon}
          onLinkClick={onLinkClick}
        />,
      )
    }
  }

  return (
    <MegaMenuLayout info={info} onLinkClick={onLinkClick}>
      <MenuSliderContent
        cards={cards}
        isLoading={isLoading}
        isError={isError}
        itemName={itemName}
        trackId={'menu-slider-' + itemName}
      />
    </MegaMenuLayout>
  )
}

type PlaceMenuProps = {
  // Closes the menu after a link is clicked
  onLinkClick: () => void
}

// "Airports" mega menu. Uses the same data as the home page section, so React Query doesn't load it twice.
export function AirportsMegaMenu({ onLinkClick }: PlaceMenuProps) {
  const airportsQuery = usePublicAirports()
  return (
    <PlaceMegaMenu
      info={AIRPORTS_MENU_INFO}
      places={buildAirportMenuPlaces(airportsQuery.data)}
      isLoading={airportsQuery.isPending}
      isError={airportsQuery.isError}
      itemName="airports"
      buildLink={buildAirportLink}
      onLinkClick={onLinkClick}
    />
  )
}

// "Stations" mega menu
export function StationsMegaMenu({ onLinkClick }: PlaceMenuProps) {
  const stationsQuery = usePublicStations()
  return (
    <PlaceMegaMenu
      info={STATIONS_MENU_INFO}
      places={buildStationMenuPlaces(stationsQuery.data)}
      isLoading={stationsQuery.isPending}
      isError={stationsQuery.isError}
      itemName="stations"
      buildLink={buildStationLink}
      onLinkClick={onLinkClick}
    />
  )
}

// "Ports" mega menu
export function PortsMegaMenu({ onLinkClick }: PlaceMenuProps) {
  const portsQuery = usePublicPorts()
  return (
    <PlaceMegaMenu
      info={PORTS_MENU_INFO}
      places={buildPortMenuPlaces(portsQuery.data)}
      isLoading={portsQuery.isPending}
      isError={portsQuery.isError}
      itemName="ports"
      buildLink={buildPortLink}
      onLinkClick={onLinkClick}
    />
  )
}
