import { ROUTES } from './routes'

// Which permission module (the same keys the server uses) protects which page.
// A page that is not listed here (e.g. Help) can be opened by everyone who is logged in.
const pagePermissionModules: { path: string; moduleKey: string }[] = [
  { path: ROUTES.dashboard, moduleKey: 'dashboard' },
  { path: ROUTES.bookings, moduleKey: 'bookings' },
  { path: ROUTES.websiteTraffic, moduleKey: 'websiteTraffic' },
  { path: ROUTES.airports, moduleKey: 'airports' },
  { path: ROUTES.stations, moduleKey: 'stations' },
  { path: ROUTES.ports, moduleKey: 'ports' },
  { path: ROUTES.cities, moduleKey: 'cities' },
  { path: ROUTES.dropdownAddresses, moduleKey: 'dropdownAddresses' },
  { path: ROUTES.banAddresses, moduleKey: 'banAddresses' },
  { path: ROUTES.congestionAddresses, moduleKey: 'congestionAddresses' },
  { path: ROUTES.vehicles, moduleKey: 'vehicles' },
  { path: ROUTES.fixedPrices, moduleKey: 'fixedPrices' },
  { path: ROUTES.priceChecker, moduleKey: 'priceChecker' },
  { path: ROUTES.surchargeAddresses, moduleKey: 'surchargeAddresses' },
  { path: ROUTES.surchargeDates, moduleKey: 'surchargeDates' },
  { path: ROUTES.surchargeNight, moduleKey: 'surchargeNight' },
  { path: ROUTES.coupons, moduleKey: 'coupons' },
  { path: ROUTES.drivers, moduleKey: 'drivers' },
  { path: ROUTES.suppliers, moduleKey: 'suppliers' },
  { path: ROUTES.blogs, moduleKey: 'blogs' },
  { path: ROUTES.events, moduleKey: 'events' },
  { path: ROUTES.partners, moduleKey: 'partners' },
  { path: ROUTES.tours, moduleKey: 'tours' },
  { path: ROUTES.faqs, moduleKey: 'faqs' },
  { path: ROUTES.termsAndConditions, moduleKey: 'terms' },
  { path: ROUTES.privacyPolicy, moduleKey: 'privacyPolicy' },
  { path: ROUTES.employees, moduleKey: 'employees' },
  { path: ROUTES.roles, moduleKey: 'roles' },
  { path: ROUTES.departments, moduleKey: 'departments' },
  { path: ROUTES.settings, moduleKey: 'settings' },
]

// Finds the permission module of a page address, e.g. '/blogs/new' -> 'blogs'.
// Gives back null when the page needs no permission.
export function getPermissionModuleForPath(pathname: string): string | null {
  for (const page of pagePermissionModules) {
    if (page.path === pathname) return page.moduleKey
    // Sub-pages count too. The dashboard ('/') is skipped because every address starts with '/'.
    if (page.path !== ROUTES.dashboard && pathname.startsWith(page.path + '/')) return page.moduleKey
  }
  return null
}
