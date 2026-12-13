import { ArrowRight, ChevronDown, ChevronRight, Phone } from 'lucide-react'
import type { ReactNode } from 'react'
import { usePublicAirports } from '../../../features/airports/hooks/usePublicAirports'
import { buildAirportLink } from '../../../features/airports/utils/buildAirportLink'
import { buildAirportMenuPlaces } from '../../../features/airports/utils/buildAirportMenuPlaces'
import { usePublicCities } from '../../../features/cities/hooks/usePublicCities'
import { buildAllCitiesLink } from '../../../features/cities/utils/buildCityLink'
import { usePublicVehicles } from '../../../features/booking/hooks/usePublicData'
import { usePublicPorts } from '../../../features/ports/hooks/usePublicPorts'
import { buildPortMenuPlaces } from '../../../features/ports/utils/buildPortMenuPlaces'
import { buildPortLink } from '../../../features/ports/utils/buildPortLink'
import { usePublicStations } from '../../../features/stations/hooks/usePublicStations'
import { buildStationMenuPlaces } from '../../../features/stations/utils/buildStationMenuPlaces'
import { buildStationLink } from '../../../features/stations/utils/buildStationLink'
import { usePublicTours } from '../../../features/tours/hooks/usePublicTours'
import { buildTourLink } from '../../../features/tours/utils/buildTourLink'
import { COMPANY } from '../../constants/company'
import {
  AIRPORTS_MENU_INFO,
  CITIES_MENU_INFO,
  FLEET_MENU_INFO,
  MAX_MOBILE_MENU_LINKS,
  NAV_LINKS,
  PORTS_MENU_INFO,
  STATIONS_MENU_INFO,
  TOURS_MENU_INFO,
} from '../../constants/navigation'
import type { MegaMenuInfo, MenuPlace, MobileMenuLink } from '../../types/navigation'
import { getLowestPriceText } from './header/getLowestPrice'
import { getTourPriceText } from './header/getTourPriceText'
import { MenuLink } from './header/MenuLink'

type MobileMenuProps = {
  // Called when a link is tapped, so the menu closes after navigating
  onClose: () => void
}

type MobileMenuSectionProps = {
  title: string
  children: ReactNode
}

// A section that opens and closes when its title is tapped (uses the browser's own <details> tag)
function MobileMenuSection({ title, children }: MobileMenuSectionProps) {
  return (
    <details className="group rounded-2xl open:bg-white/3">
      <summary className="flex h-12 cursor-pointer list-none items-center justify-between rounded-2xl px-4 text-[15px] font-medium text-white/85 transition-colors hover:bg-white/5 hover:text-white [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="size-4 text-white/50 transition-transform duration-300 group-open:rotate-180 group-open:text-accent-bright" strokeWidth={2.25} />
      </summary>
      <div className="px-4 pb-3">{children}</div>
    </details>
  )
}

type MobileLinkListProps = {
  links: MobileMenuLink[]
  info: MegaMenuInfo
  onClose: () => void
}

// Links inside an open section (name + small grey detail), then the "View all" link
function MobileLinkList({ links, info, onClose }: MobileLinkListProps) {
  return (
    <ul className="border-l border-white/10 pl-3">
      {links.map((link) => (
        <li key={link.href + link.label}>
          <MenuLink
            href={link.href}
            onClick={onClose}
            className="flex items-center justify-between gap-3 py-2 text-sm text-white/65 transition-colors hover:text-white"
          >
            <span className="truncate">{link.label}</span>
            {link.detail !== '' && <span className="shrink-0 text-xs text-white/40">{link.detail}</span>}
          </MenuLink>
        </li>
      ))}
      <li>
        <MenuLink href={info.viewAllHref} onClick={onClose} className="flex items-center gap-1.5 py-2 text-sm font-semibold text-white">
          {info.viewAllLabel}
          <ArrowRight className="size-3.5 text-accent-bright" strokeWidth={2.25} />
        </MenuLink>
      </li>
    </ul>
  )
}

// The first few places as links with their lowest price. Empty while loading.
function buildPlaceLinks(places: MenuPlace[] | undefined, buildLink: (placeId: string) => string): MobileMenuLink[] {
  const links: MobileMenuLink[] = []
  if (!places) {
    return links
  }
  for (const place of places.slice(0, MAX_MOBILE_MENU_LINKS)) {
    links.push({ label: place.name, href: buildLink(place.id), detail: getLowestPriceText(place.vehicles) })
  }
  return links
}

// "Airports" section
function MobileAirports({ onClose }: MobileMenuProps) {
  const airportsQuery = usePublicAirports()
  const links = buildPlaceLinks(buildAirportMenuPlaces(airportsQuery.data), buildAirportLink)
  return <MobileLinkList links={links} info={AIRPORTS_MENU_INFO} onClose={onClose} />
}

// "Stations" section
function MobileStations({ onClose }: MobileMenuProps) {
  const stationsQuery = usePublicStations()
  const links = buildPlaceLinks(buildStationMenuPlaces(stationsQuery.data), buildStationLink)
  return <MobileLinkList links={links} info={STATIONS_MENU_INFO} onClose={onClose} />
}

// "Ports" section
function MobilePorts({ onClose }: MobileMenuProps) {
  const portsQuery = usePublicPorts()
  const links = buildPlaceLinks(buildPortMenuPlaces(portsQuery.data), buildPortLink)
  return <MobileLinkList links={links} info={PORTS_MENU_INFO} onClose={onClose} />
}

// "Tours" section: the first tours with their price
function MobileTours({ onClose }: MobileMenuProps) {
  const toursQuery = usePublicTours()
  const links: MobileMenuLink[] = []
  if (toursQuery.data) {
    for (const tour of toursQuery.data.slice(0, MAX_MOBILE_MENU_LINKS)) {
      links.push({ label: tour.title, href: buildTourLink(tour.id), detail: getTourPriceText(tour) })
    }
  }
  return <MobileLinkList links={links} info={TOURS_MENU_INFO} onClose={onClose} />
}

// "Fleet" section: the first vehicles with how many passengers fit.
// Vehicles have no page of their own, so they link to the quote form (same as the fleet section).
function MobileFleet({ onClose }: MobileMenuProps) {
  const vehiclesQuery = usePublicVehicles()
  const links: MobileMenuLink[] = []
  if (vehiclesQuery.data) {
    for (const vehicle of vehiclesQuery.data.slice(0, MAX_MOBILE_MENU_LINKS)) {
      links.push({ label: vehicle.name, href: '/#quote', detail: vehicle.passengerCapacity + ' passengers' })
    }
  }
  return <MobileLinkList links={links} info={FLEET_MENU_INFO} onClose={onClose} />
}

// "Cities" section: the first cities with how many routes they have
function MobileCities({ onClose }: MobileMenuProps) {
  const citiesQuery = usePublicCities()
  const links: MobileMenuLink[] = []
  if (citiesQuery.data) {
    for (const city of citiesQuery.data.slice(0, MAX_MOBILE_MENU_LINKS)) {
      links.push({ label: city.name, href: buildAllCitiesLink(city.id), detail: city.routes.length + ' routes' })
    }
  }
  return <MobileLinkList links={links} info={CITIES_MENU_INFO} onClose={onClose} />
}

// Drop-down menu for phones and tablets (the desktop header shows the mega menus instead).
// Each item opens to show its first few links. It scrolls on its own if it is taller than the screen.
export function MobileMenu({ onClose }: MobileMenuProps) {
  return (
    <div
      id="mobile-menu"
      className="absolute inset-x-4 top-full z-40 mt-2 max-h-[calc(100svh-6rem)] overflow-y-auto overscroll-contain rounded-3xl border border-white/10 bg-night-raised p-2 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.95)] motion-safe:animate-menu-in sm:inset-x-6 lg:hidden"
    >
      <nav aria-label="Mobile">
        <MobileMenuSection title="Airports">
          <MobileAirports onClose={onClose} />
        </MobileMenuSection>
        <MobileMenuSection title="Stations">
          <MobileStations onClose={onClose} />
        </MobileMenuSection>
        <MobileMenuSection title="Ports">
          <MobilePorts onClose={onClose} />
        </MobileMenuSection>
        <MobileMenuSection title="Tours">
          <MobileTours onClose={onClose} />
        </MobileMenuSection>
        <MobileMenuSection title="Fleet">
          <MobileFleet onClose={onClose} />
        </MobileMenuSection>
        <MobileMenuSection title="Cities">
          <MobileCities onClose={onClose} />
        </MobileMenuSection>
        <ul>
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <MenuLink
                href={link.href}
                onClick={onClose}
                className="flex h-12 items-center justify-between rounded-2xl px-4 text-[15px] font-medium text-white/85 transition-colors hover:bg-white/5 hover:text-white"
              >
                {link.label}
                <ChevronRight className="size-4 text-white/30" strokeWidth={2.25} />
              </MenuLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-2 grid gap-2 border-t border-white/10 p-2 pt-3">
        <a
          href={COMPANY.phoneLink}
          className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-white/15 text-sm font-semibold text-white"
        >
          <Phone className="size-4 text-accent" strokeWidth={2} />
          {COMPANY.phoneDisplay}
        </a>
        <a
          href="/#quote"
          onClick={onClose}
          className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-accent text-sm font-semibold text-white shadow-[0_12px_30px_-10px_rgba(252,98,3,0.8)]"
        >
          Get an instant quote
          <ArrowRight className="size-4" strokeWidth={2.25} />
        </a>
      </div>
    </div>
  )
}
