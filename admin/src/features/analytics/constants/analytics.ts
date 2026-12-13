import { Monitor, Smartphone, Tablet, type LucideIcon } from 'lucide-react'
import type { DeviceType, TrafficPeriod } from '../types/analytics'

// How often the live numbers are reloaded (the page updates by itself, no refresh needed)
export const LIVE_REFRESH_MS = 5 * 1000

// How often today's / this month's totals are reloaded
export const SUMMARY_REFRESH_MS = 30 * 1000

// The public website's address, used to open a page in a new tab
export const WEBSITE_URL: string = import.meta.env.VITE_WEBSITE_URL || 'http://localhost:5174'

// Fixed names for the website's fixed pages
export const WEBSITE_PAGE_NAMES: { [path: string]: string } = {
  '/': 'Home',
  '/booking/vehicles': 'Booking – choose vehicle',
  '/booking/details': 'Booking – passenger details',
  '/booking/confirmation': 'Booking – confirmation',
  '/cities': 'Cities',
  '/airport-routes': 'Airport routes',
  '/station-routes': 'Station routes',
  '/port-routes': 'Port routes',
  '/blogs': 'Blog',
  '/faqs': 'FAQs',
  '/terms-and-conditions': 'Terms & Conditions',
  '/privacy-policy': 'Privacy Policy',
  '/drive-with-us': 'Drive with us',
  '/register-as-supplier': 'Register as a supplier',
  '/tour-booking': 'Tour booking',
  '/fixed-price-booking': 'Fixed price booking',
}

// Names for detail pages whose URL ends in an id, e.g. "/airports/6af88c…" → "Airport"
export const WEBSITE_SECTION_NAMES: { [section: string]: string } = {
  airports: 'Airport',
  'airport-routes': 'Airport route',
  stations: 'Station',
  'station-routes': 'Station route',
  ports: 'Port',
  'port-routes': 'Port route',
  'city-routes': 'City route',
  tours: 'Tour',
  events: 'Event',
  blogs: 'Blog post',
}

export const DEVICE_LABELS: { [device: string]: string } = {
  desktop: 'Desktop',
  mobile: 'Mobile',
  tablet: 'Tablet',
}

export const DEVICE_ICONS: { [device: string]: LucideIcon } = {
  desktop: Monitor,
  mobile: Smartphone,
  tablet: Tablet,
}

export function getDeviceLabel(device: DeviceType): string {
  return DEVICE_LABELS[device]
}

export const TRAFFIC_PERIOD_OPTIONS: { value: TrafficPeriod; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: 'month', label: 'This month' },
  { value: 'allTime', label: 'All time' },
]
