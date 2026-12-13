import {
  Activity,
  Banknote,
  Briefcase,
  Building2,
  CalendarClock,
  CalendarPlus,
  Calculator,
  Car,
  CircleHelp,
  UserRound,
  FileText,
  Handshake,
  Gauge,
  House,
  LifeBuoy,
  List,
  Map,
  MapPin,
  MapPinned,
  MapPinOff,
  MapPinPlus,
  Moon,
  Newspaper,
  PartyPopper,
  Plane,
  Route,
  Ship,
  Settings,
  ShieldCheck,
  Tags,
  Ticket,
  TrafficCone,
  TrainFront,
} from 'lucide-react'
import type { MobileTab, NavItem, NavSection, QuickAction } from '../types/navigation'
import { ROUTES } from './routes'

export const mainNavigation: NavSection[] = [
  {
    title: 'Overview',
    items: [
      { path: ROUTES.dashboard, label: 'Dashboard', icon: Gauge },
      { path: ROUTES.bookings, label: 'Bookings', icon: List },
      { path: ROUTES.websiteTraffic, label: 'Website Traffic', icon: Activity },
    ],
  },
  {
    title: 'Addresses',
    items: [
      { path: ROUTES.airports, label: 'Airports', icon: Plane },
      { path: ROUTES.airportRoutes, label: 'Airport Routes', icon: Route },
      { path: ROUTES.stations, label: 'Stations', icon: TrainFront },
      { path: ROUTES.stationRoutes, label: 'Station Routes', icon: Route },
      { path: ROUTES.ports, label: 'Ports', icon: Ship },
      { path: ROUTES.portRoutes, label: 'Port Routes', icon: Route },
      { path: ROUTES.cities, label: 'Cities', icon: Building2 },
      { path: ROUTES.cityRoutes, label: 'City Routes', icon: Route },
      { path: ROUTES.dropdownAddresses, label: 'Drop down Addresses', icon: MapPin },
      { path: ROUTES.banAddresses, label: 'Ban Addresses', icon: MapPinOff },
      { path: ROUTES.congestionAddresses, label: 'Congestion Addresses', icon: TrafficCone },
    ],
  },
  {
    title: 'Pricing',
    items: [
      { path: ROUTES.vehicles, label: 'Vehicles & Mileage Setting', icon: Car },
      { path: ROUTES.fixedPrices, label: 'Fixed Price Setting', icon: Banknote },
      { path: ROUTES.priceChecker, label: 'Price Checker', icon: Calculator },
    ],
  },
  {
    title: 'Surcharges',
    items: [
      { path: ROUTES.surchargeAddresses, label: 'Surcharge Addresses', icon: Map },
      { path: ROUTES.surchargeDates, label: 'Surcharge On Date', icon: CalendarClock },
      { path: ROUTES.surchargeNight, label: 'Surcharge Night', icon: Moon },
    ],
  },
  {
    title: 'Drivers',
    items: [
      { path: ROUTES.drivers, label: 'Drivers', icon: UserRound },
      { path: ROUTES.suppliers, label: 'Suppliers', icon: Briefcase },
    ],
  },
  {
    title: 'Coupons',
    items: [{ path: ROUTES.coupons, label: 'All Coupons', icon: Ticket }],
  },
  {
    title: 'Content',
    items: [
      { path: ROUTES.blogs, label: 'Blogs', icon: Newspaper },
      { path: ROUTES.events, label: 'Events', icon: PartyPopper },
      { path: ROUTES.partners, label: 'Partners', icon: Handshake },
      { path: ROUTES.tours, label: 'Tours', icon: MapPinned },
      { path: ROUTES.faqs, label: 'FAQs', icon: CircleHelp },
      { path: ROUTES.termsAndConditions, label: 'Terms & Conditions', icon: FileText },
      { path: ROUTES.privacyPolicy, label: 'Privacy Policy', icon: ShieldCheck },
    ],
  },
]

export const footerNavigation: NavItem[] = [
  { path: ROUTES.settings, label: 'Settings', icon: Settings },
  { path: ROUTES.help, label: 'Help & Support', icon: LifeBuoy },
]

// Tabs in the mobile bottom bar. The bar shows the first two on the left of the
// centre "+" button, and the rest on the right next to the "Menu" button.
export const mobileTabs: MobileTab[] = [
  { path: ROUTES.dashboard, label: 'Home', icon: House, relatedPaths: [] },
  { path: ROUTES.bookings, label: 'Bookings', icon: List, relatedPaths: [] },
  {
    path: ROUTES.vehicles,
    label: 'Pricing',
    icon: Tags,
    relatedPaths: [ROUTES.fixedPrices, ROUTES.priceChecker],
  },
]

// Shortcuts in the sheet that opens from the mobile "+" button
export const quickActions: QuickAction[] = [
  { path: ROUTES.newBooking, label: 'New booking', hint: 'Bookings', icon: CalendarPlus },
  { path: ROUTES.airports, label: 'Airport', hint: 'Addresses', icon: Plane },
  { path: ROUTES.airportRoutes, label: 'Airport route', hint: 'Addresses', icon: Route },
  { path: ROUTES.stations, label: 'Station', hint: 'Addresses', icon: TrainFront },
  { path: ROUTES.stationRoutes, label: 'Station route', hint: 'Addresses', icon: Route },
  { path: ROUTES.ports, label: 'Port', hint: 'Addresses', icon: Ship },
  { path: ROUTES.portRoutes, label: 'Port route', hint: 'Addresses', icon: Route },
  { path: ROUTES.cities, label: 'City', hint: 'Addresses', icon: Building2 },
  { path: ROUTES.cityRoutes, label: 'City route', hint: 'Addresses', icon: Route },
  { path: ROUTES.dropdownAddresses, label: 'Dropdown address', hint: 'Addresses', icon: MapPinPlus },
  { path: ROUTES.banAddresses, label: 'Ban address', hint: 'Addresses', icon: MapPinOff },
  { path: ROUTES.congestionAddresses, label: 'Congestion address', hint: 'Addresses', icon: TrafficCone },
  { path: ROUTES.vehicles, label: 'Vehicle', hint: 'Pricing', icon: Car },
  { path: ROUTES.fixedPrices, label: 'Fixed price', hint: 'Pricing', icon: Banknote },
  { path: ROUTES.priceChecker, label: 'Price checker', hint: 'Pricing', icon: Calculator },
  { path: ROUTES.surchargeAddresses, label: 'Surcharge address', hint: 'Surcharges', icon: Map },
  { path: ROUTES.surchargeDates, label: 'Date surcharge', hint: 'Surcharges', icon: CalendarClock },
  { path: ROUTES.surchargeNight, label: 'Night surcharge', hint: 'Surcharges', icon: Moon },
  { path: ROUTES.coupons, label: 'Coupon', hint: 'Coupons', icon: Ticket },
  { path: ROUTES.newBlog, label: 'Blog post', hint: 'Content', icon: Newspaper },
  { path: ROUTES.events, label: 'Event', hint: 'Content', icon: PartyPopper },
  { path: ROUTES.partners, label: 'Partner', hint: 'Content', icon: Handshake },
  { path: ROUTES.tours, label: 'Tour', hint: 'Content', icon: MapPinned },
  { path: ROUTES.faqs, label: 'FAQ', hint: 'Content', icon: CircleHelp },
  { path: ROUTES.termsAndConditions, label: 'Terms & Conditions', hint: 'Content', icon: FileText },
  { path: ROUTES.privacyPolicy, label: 'Privacy Policy', hint: 'Content', icon: ShieldCheck },
]

// Looks up the label of the page at a URL, e.g. '/bookings' -> 'Bookings'
export function getNavItemLabel(pathname: string): string {
  const allItems: NavItem[] = [...footerNavigation]
  for (const section of mainNavigation) {
    allItems.push(...section.items)
  }

  // Also match sub-pages, so '/bookings/123' still finds the 'Bookings' item.
  // The dashboard ('/') is skipped here because every URL starts with '/'.
  const foundItem = allItems.find(
    (item) => item.path === pathname || (item.path !== ROUTES.dashboard && pathname.startsWith(item.path + '/')),
  )
  return foundItem ? foundItem.label : ''
}
