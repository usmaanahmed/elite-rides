import { Anchor, Building2, CarFront, MapPinned, Plane, TrainFront } from 'lucide-react'
import type { MegaMenuInfo, MegaMenuItem, NavLink } from '../types/navigation'

// Header buttons that open a mega menu, in the order they are shown
export const MEGA_MENU_ITEMS: MegaMenuItem[] = [
  { id: 'airports', label: 'Airports' },
  { id: 'stations', label: 'Stations' },
  { id: 'ports', label: 'Ports' },
  { id: 'tours', label: 'Tours' },
  { id: 'fleet', label: 'Fleet' },
  { id: 'cities', label: 'Cities' },
]

// Plain menu links (header), shown after the mega menu buttons. They point to sections of the home page.
// Home, Services, Blogs, FAQs, About Us and Contact Us are in the footer ("Company" column).
export const NAV_LINKS: NavLink[] = [
  { label: 'Drive With Us', href: '/drive-with-us' },
]

// How many cards the slider inside a mega menu shows at once
export const MENU_CARDS_PER_PAGE = 3

// How many links each section of the mobile menu lists before its "View all" link
export const MAX_MOBILE_MENU_LINKS = 5

// Big background icon and "View all" link of each mega menu
export const AIRPORTS_MENU_INFO: MegaMenuInfo = {
  icon: Plane,
  viewAllLabel: 'All airports',
  viewAllHref: '/#airports',
}

export const STATIONS_MENU_INFO: MegaMenuInfo = {
  icon: TrainFront,
  viewAllLabel: 'All stations',
  viewAllHref: '/#stations',
}

export const PORTS_MENU_INFO: MegaMenuInfo = {
  icon: Anchor,
  viewAllLabel: 'All ports',
  viewAllHref: '/#ports',
}

export const TOURS_MENU_INFO: MegaMenuInfo = {
  icon: MapPinned,
  viewAllLabel: 'All tours',
  viewAllHref: '/#tours',
}

export const CITIES_MENU_INFO: MegaMenuInfo = {
  icon: Building2,
  viewAllLabel: 'All cities',
  viewAllHref: '/cities',
}

export const FLEET_MENU_INFO: MegaMenuInfo = {
  icon: CarFront,
  viewAllLabel: 'View the full fleet',
  viewAllHref: '/#fleet',
}
