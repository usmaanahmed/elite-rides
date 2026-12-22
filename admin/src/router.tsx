import { createBrowserRouter, Navigate } from 'react-router'
import { LoginPage } from './features/auth/pages/LoginPage'
import { DashboardLayout } from './shared/components/layout/DashboardLayout'
import { ProtectedRoute } from './shared/components/routing/ProtectedRoute'
import { ROUTES } from './shared/constants/routes'
import { ComingSoonPage } from './shared/pages/ComingSoonPage'
import { NotFoundPage } from './shared/pages/NotFoundPage'

// Pages are loaded with `lazy`: the browser downloads a page's code only when that page is opened,
// so the first load stays small and fast.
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
          { index: true, lazy: () => import('./features/dashboard/pages/DashboardPage').then((module) => ({ Component: module.DashboardPage })) },
          { path: ROUTES.bookings, lazy: () => import('./features/bookings/pages/BookingsPage').then((module) => ({ Component: module.BookingsPage })) },
          { path: ROUTES.newBooking, lazy: () => import('./features/bookings/pages/NewBookingPage').then((module) => ({ Component: module.NewBookingPage })) },
          { path: ROUTES.websiteTraffic, lazy: () => import('./features/analytics/pages/WebsiteTrafficPage').then((module) => ({ Component: module.WebsiteTrafficPage })) },
          { path: ROUTES.airports, lazy: () => import('./features/airports/pages/AirportsPage').then((module) => ({ Component: module.AirportsPage })) },
          // The old Airport Routes page is now part of the Airports page
          { path: '/airport-routes', element: <Navigate to={ROUTES.airports} replace /> },
          { path: ROUTES.stations, lazy: () => import('./features/stations/pages/StationsPage').then((module) => ({ Component: module.StationsPage })) },
          // The old Station Routes page is now part of the Stations page
          { path: '/station-routes', element: <Navigate to={ROUTES.stations} replace /> },
          { path: ROUTES.ports, lazy: () => import('./features/ports/pages/PortsPage').then((module) => ({ Component: module.PortsPage })) },
          // The old Port Routes page is now part of the Ports page
          { path: '/port-routes', element: <Navigate to={ROUTES.ports} replace /> },
          { path: ROUTES.cities, lazy: () => import('./features/cities/pages/CitiesPage').then((module) => ({ Component: module.CitiesPage })) },
          // The old City Routes page is now part of the Cities page
          { path: '/city-routes', element: <Navigate to={ROUTES.cities} replace /> },
          { path: ROUTES.dropdownAddresses, lazy: () => import('./features/addresses/pages/DropdownAddressesPage').then((module) => ({ Component: module.DropdownAddressesPage })) },
          { path: ROUTES.banAddresses, lazy: () => import('./features/addresses/pages/BanAddressesPage').then((module) => ({ Component: module.BanAddressesPage })) },
          { path: ROUTES.congestionAddresses, lazy: () => import('./features/addresses/pages/CongestionAddressesPage').then((module) => ({ Component: module.CongestionAddressesPage })) },
          { path: ROUTES.vehicles, lazy: () => import('./features/vehicles/pages/VehiclesMileagePage').then((module) => ({ Component: module.VehiclesMileagePage })) },
          { path: ROUTES.fixedPrices, lazy: () => import('./features/pricing/pages/FixedPricePage').then((module) => ({ Component: module.FixedPricePage })) },
          { path: ROUTES.surchargeAddresses, lazy: () => import('./features/surcharges/pages/SurchargeAddressesPage').then((module) => ({ Component: module.SurchargeAddressesPage })) },
          { path: ROUTES.surchargeDates, lazy: () => import('./features/surcharges/pages/SurchargeOnDatePage').then((module) => ({ Component: module.SurchargeOnDatePage })) },
          { path: ROUTES.surchargeNight, lazy: () => import('./features/surcharges/pages/SurchargeNightPage').then((module) => ({ Component: module.SurchargeNightPage })) },
          { path: ROUTES.coupons, lazy: () => import('./features/coupons/pages/CouponsPage').then((module) => ({ Component: module.CouponsPage })) },
          { path: ROUTES.blogs, lazy: () => import('./features/blogs/pages/BlogsPage').then((module) => ({ Component: module.BlogsPage })) },
          { path: ROUTES.newBlog, lazy: () => import('./features/blogs/pages/NewBlogPage').then((module) => ({ Component: module.NewBlogPage })) },
          { path: ROUTES.editBlog, lazy: () => import('./features/blogs/pages/EditBlogPage').then((module) => ({ Component: module.EditBlogPage })) },
          { path: ROUTES.events, lazy: () => import('./features/events/pages/EventsPage').then((module) => ({ Component: module.EventsPage })) },
          { path: ROUTES.partners, lazy: () => import('./features/partners/pages/PartnersPage').then((module) => ({ Component: module.PartnersPage })) },
          { path: ROUTES.tours, lazy: () => import('./features/tours/pages/ToursPage').then((module) => ({ Component: module.ToursPage })) },
          { path: ROUTES.drivers, lazy: () => import('./features/drivers/pages/DriversPage').then((module) => ({ Component: module.DriversPage })) },
          { path: ROUTES.suppliers, lazy: () => import('./features/suppliers/pages/SuppliersPage').then((module) => ({ Component: module.SuppliersPage })) },
          { path: ROUTES.faqs, lazy: () => import('./features/faqs/pages/FaqsPage').then((module) => ({ Component: module.FaqsPage })) },
          { path: ROUTES.termsAndConditions, lazy: () => import('./features/terms/pages/TermsPage').then((module) => ({ Component: module.TermsPage })) },
          { path: ROUTES.privacyPolicy, lazy: () => import('./features/privacyPolicy/pages/PrivacyPolicyPage').then((module) => ({ Component: module.PrivacyPolicyPage })) },
          { path: ROUTES.priceChecker, lazy: () => import('./features/priceChecker/pages/PriceCheckerPage').then((module) => ({ Component: module.PriceCheckerPage })) },
          { path: ROUTES.employees, lazy: () => import('./features/employees/pages/EmployeesPage').then((module) => ({ Component: module.EmployeesPage })) },
          { path: ROUTES.roles, lazy: () => import('./features/roles/pages/RolesPage').then((module) => ({ Component: module.RolesPage })) },
          { path: ROUTES.departments, lazy: () => import('./features/departments/pages/DepartmentsPage').then((module) => ({ Component: module.DepartmentsPage })) },
          { path: ROUTES.settings, lazy: () => import('./features/settings/pages/SettingsPage').then((module) => ({ Component: module.SettingsPage })) },
          { path: ROUTES.help, element: <ComingSoonPage title="Help & Support" /> },
          { path: ROUTES.apiTest, lazy: () => import('./features/connection-test/pages/ApiTestPage').then((module) => ({ Component: module.ApiTestPage })) },
          // '*' matches any URL not listed above
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
