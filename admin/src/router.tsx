import { createBrowserRouter } from 'react-router'
import { AirportsPage } from './features/airports/pages/AirportsPage'
import { WebsiteTrafficPage } from './features/analytics/pages/WebsiteTrafficPage'
import { AirportRoutesPage } from './features/airportRoutes/pages/AirportRoutesPage'
import { PortRoutesPage } from './features/portRoutes/pages/PortRoutesPage'
import { CitiesPage } from './features/cities/pages/CitiesPage'
import { CityRoutesPage } from './features/cityRoutes/pages/CityRoutesPage'
import { StationRoutesPage } from './features/stationRoutes/pages/StationRoutesPage'
import { BanAddressesPage } from './features/addresses/pages/BanAddressesPage'
import { BlogsPage } from './features/blogs/pages/BlogsPage'
import { EditBlogPage } from './features/blogs/pages/EditBlogPage'
import { NewBlogPage } from './features/blogs/pages/NewBlogPage'
import { NewBookingPage } from './features/bookings/pages/NewBookingPage'
import { PriceCheckerPage } from './features/priceChecker/pages/PriceCheckerPage'
import { CouponsPage } from './features/coupons/pages/CouponsPage'
import { CongestionAddressesPage } from './features/addresses/pages/CongestionAddressesPage'
import { DropdownAddressesPage } from './features/addresses/pages/DropdownAddressesPage'
import { LoginPage } from './features/auth/pages/LoginPage'
import { BookingsPage } from './features/bookings/pages/BookingsPage'
import { ApiTestPage } from './features/connection-test/pages/ApiTestPage'
import { DashboardPage } from './features/dashboard/pages/DashboardPage'
import { DriversPage } from './features/drivers/pages/DriversPage'
import { SuppliersPage } from './features/suppliers/pages/SuppliersPage'
import { EventsPage } from './features/events/pages/EventsPage'
import { PartnersPage } from './features/partners/pages/PartnersPage'
import { FaqsPage } from './features/faqs/pages/FaqsPage'
import { FixedPricePage } from './features/pricing/pages/FixedPricePage'
import { SettingsPage } from './features/settings/pages/SettingsPage'
import { TermsPage } from './features/terms/pages/TermsPage'
import { PrivacyPolicyPage } from './features/privacyPolicy/pages/PrivacyPolicyPage'
import { ToursPage } from './features/tours/pages/ToursPage'
import { PortsPage } from './features/ports/pages/PortsPage'
import { StationsPage } from './features/stations/pages/StationsPage'
import { SurchargeAddressesPage } from './features/surcharges/pages/SurchargeAddressesPage'
import { SurchargeNightPage } from './features/surcharges/pages/SurchargeNightPage'
import { SurchargeOnDatePage } from './features/surcharges/pages/SurchargeOnDatePage'
import { VehiclesMileagePage } from './features/vehicles/pages/VehiclesMileagePage'
import { DashboardLayout } from './shared/components/layout/DashboardLayout'
import { ProtectedRoute } from './shared/components/routing/ProtectedRoute'
import { ROUTES } from './shared/constants/routes'
import { ComingSoonPage } from './shared/pages/ComingSoonPage'
import { NotFoundPage } from './shared/pages/NotFoundPage'

// Everything except /login is nested inside ProtectedRoute, which sends
// anyone who is not logged in back to /login. DashboardLayout then renders
// the sidebar and topbar, and shows the current page where its <Outlet /> is.
export const router = createBrowserRouter([
  { path: ROUTES.login, element: <LoginPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: ROUTES.dashboard,
        element: <DashboardLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: ROUTES.bookings, element: <BookingsPage /> },
          { path: ROUTES.newBooking, element: <NewBookingPage /> },
          { path: ROUTES.websiteTraffic, element: <WebsiteTrafficPage /> },
          { path: ROUTES.airports, element: <AirportsPage /> },
          { path: ROUTES.airportRoutes, element: <AirportRoutesPage /> },
          { path: ROUTES.stations, element: <StationsPage /> },
          { path: ROUTES.stationRoutes, element: <StationRoutesPage /> },
          { path: ROUTES.ports, element: <PortsPage /> },
          { path: ROUTES.portRoutes, element: <PortRoutesPage /> },
          { path: ROUTES.cities, element: <CitiesPage /> },
          { path: ROUTES.cityRoutes, element: <CityRoutesPage /> },
          { path: ROUTES.dropdownAddresses, element: <DropdownAddressesPage /> },
          { path: ROUTES.banAddresses, element: <BanAddressesPage /> },
          { path: ROUTES.congestionAddresses, element: <CongestionAddressesPage /> },
          { path: ROUTES.vehicles, element: <VehiclesMileagePage /> },
          { path: ROUTES.fixedPrices, element: <FixedPricePage /> },
          { path: ROUTES.surchargeAddresses, element: <SurchargeAddressesPage /> },
          { path: ROUTES.surchargeDates, element: <SurchargeOnDatePage /> },
          { path: ROUTES.surchargeNight, element: <SurchargeNightPage /> },
          { path: ROUTES.coupons, element: <CouponsPage /> },
          { path: ROUTES.blogs, element: <BlogsPage /> },
          { path: ROUTES.newBlog, element: <NewBlogPage /> },
          { path: ROUTES.editBlog, element: <EditBlogPage /> },
          { path: ROUTES.events, element: <EventsPage /> },
          { path: ROUTES.partners, element: <PartnersPage /> },
          { path: ROUTES.tours, element: <ToursPage /> },
          { path: ROUTES.drivers, element: <DriversPage /> },
          { path: ROUTES.suppliers, element: <SuppliersPage /> },
          { path: ROUTES.faqs, element: <FaqsPage /> },
          { path: ROUTES.termsAndConditions, element: <TermsPage /> },
          { path: ROUTES.privacyPolicy, element: <PrivacyPolicyPage /> },
          { path: ROUTES.priceChecker, element: <PriceCheckerPage /> },
          { path: ROUTES.settings, element: <SettingsPage /> },
          { path: ROUTES.help, element: <ComingSoonPage title="Help & Support" /> },
          { path: ROUTES.apiTest, element: <ApiTestPage /> },
          // '*' matches any URL not listed above
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
