import type { NavLink } from '../../../shared/types/navigation'
import { ROUTES } from '../../../shared/constants/routes'

// Pages with a fixed URL, shown in the "Main pages" column of the sitemap page.
// Booking steps are left out: a customer only reaches them from the booking form.
export const SITEMAP_MAIN_PAGES: NavLink[] = [
  { label: 'Home', href: ROUTES.home },
  { label: 'City to city transfers', href: ROUTES.cities },
  { label: 'Airport transfers', href: ROUTES.airportRoutes },
  { label: 'Station transfers', href: ROUTES.stationRoutes },
  { label: 'Port transfers', href: ROUTES.portRoutes },
  { label: 'Blogs', href: ROUTES.blogs },
  { label: 'FAQs', href: ROUTES.faqs },
  { label: 'Drive with us', href: ROUTES.driveWithUs },
  { label: 'Register as a Supplier', href: ROUTES.registerSupplier },
  { label: 'Terms & Conditions', href: ROUTES.termsAndConditions },
  { label: 'Privacy Policy', href: ROUTES.privacyPolicy },
]
