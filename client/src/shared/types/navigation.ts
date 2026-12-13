import type { LucideIcon } from 'lucide-react'
import type { FixedPriceVehicle } from '../../features/fixedPrice/types/fixedPrice'

// One link in the website's main menu
export type NavLink = {
  label: string
  href: string
}

// Which mega menu is open in the header. '' = none is open.
export type MegaMenuId = '' | 'airports' | 'stations' | 'ports' | 'tours' | 'fleet' | 'cities'

// One header button that opens a mega menu
export type MegaMenuItem = {
  id: MegaMenuId
  label: string
}

// What each mega menu needs besides its cards: the big background icon and the "View all" link under the slider
export type MegaMenuInfo = {
  icon: LucideIcon
  viewAllLabel: string
  viewAllHref: string
}

// An airport, station or port as the menu needs it (all three have these fields)
export type MenuPlace = {
  id: string
  name: string
  address: string
  imageUrls: string[]
  vehicles: FixedPriceVehicle[]
}

// One link inside an open section of the mobile menu, e.g. "Heathrow Airport" + "From £59.00"
export type MobileMenuLink = {
  label: string
  href: string
  // Small grey text on the right (price, passengers). '' = nothing.
  detail: string
}
