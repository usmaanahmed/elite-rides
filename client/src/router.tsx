import { createBrowserRouter } from 'react-router'
import { AirportDetailsPage } from './features/airports/pages/AirportDetailsPage'
import { AirportRouteDetailsPage } from './features/airports/pages/AirportRouteDetailsPage'
import { AirportRoutesPage } from './features/airports/pages/AirportRoutesPage'
import { BlogDetailsPage } from './features/blogs/pages/BlogDetailsPage'
import { BlogsPage } from './features/blogs/pages/BlogsPage'
import { BookingConfirmationPage } from './features/booking/pages/BookingConfirmationPage'
import { BookingDetailsPage } from './features/booking/pages/BookingDetailsPage'
import { ChooseVehiclePage } from './features/booking/pages/ChooseVehiclePage'
import { CitiesPage } from './features/cities/pages/CitiesPage'
import { CityRouteDetailsPage } from './features/cities/pages/CityRouteDetailsPage'
import { DriveWithUsPage } from './features/drivers/pages/DriveWithUsPage'
import { EventDetailsPage } from './features/events/pages/EventDetailsPage'
import { FaqsPage } from './features/faqs/pages/FaqsPage'
import { FixedPriceBookingPage } from './features/fixedPrice/pages/FixedPriceBookingPage'
import { HomePage } from './features/home/pages/HomePage'
import { PortDetailsPage } from './features/ports/pages/PortDetailsPage'
import { PortRouteDetailsPage } from './features/ports/pages/PortRouteDetailsPage'
import { PortRoutesPage } from './features/ports/pages/PortRoutesPage'
import { StationDetailsPage } from './features/stations/pages/StationDetailsPage'
import { StationRouteDetailsPage } from './features/stations/pages/StationRouteDetailsPage'
import { StationRoutesPage } from './features/stations/pages/StationRoutesPage'
import { SupplierRegistrationPage } from './features/suppliers/pages/SupplierRegistrationPage'
import { TermsPage } from './features/terms/pages/TermsPage'
import { PrivacyPolicyPage } from './features/privacyPolicy/pages/PrivacyPolicyPage'
import { TourBookingPage } from './features/tours/pages/TourBookingPage'
import { TourDetailsPage } from './features/tours/pages/TourDetailsPage'
import { SitemapPage } from './features/sitemap/pages/SitemapPage'
import { RootLayout } from './shared/components/layout/RootLayout'
import { ROUTES } from './shared/constants/routes'

// Every page of the website. Unknown URLs show the home page.
// RootLayout wraps every page and scrolls to the top on each page change.
const pages = [
  { path: ROUTES.home, element: <HomePage /> },
  { path: ROUTES.chooseVehicle, element: <ChooseVehiclePage /> },
  { path: ROUTES.bookingDetails, element: <BookingDetailsPage /> },
  { path: ROUTES.bookingConfirmation, element: <BookingConfirmationPage /> },
  { path: ROUTES.cities, element: <CitiesPage /> },
  { path: ROUTES.cityRouteDetails, element: <CityRouteDetailsPage /> },
  { path: ROUTES.airportDetails, element: <AirportDetailsPage /> },
  { path: ROUTES.airportRoutes, element: <AirportRoutesPage /> },
  { path: ROUTES.airportRouteDetails, element: <AirportRouteDetailsPage /> },
  { path: ROUTES.stationDetails, element: <StationDetailsPage /> },
  { path: ROUTES.stationRoutes, element: <StationRoutesPage /> },
  { path: ROUTES.stationRouteDetails, element: <StationRouteDetailsPage /> },
  { path: ROUTES.portDetails, element: <PortDetailsPage /> },
  { path: ROUTES.portRoutes, element: <PortRoutesPage /> },
  { path: ROUTES.portRouteDetails, element: <PortRouteDetailsPage /> },
  { path: ROUTES.tourDetails, element: <TourDetailsPage /> },
  { path: ROUTES.eventDetails, element: <EventDetailsPage /> },
  { path: ROUTES.blogs, element: <BlogsPage /> },
  { path: ROUTES.blogDetails, element: <BlogDetailsPage /> },
  { path: ROUTES.driveWithUs, element: <DriveWithUsPage /> },
  { path: ROUTES.registerSupplier, element: <SupplierRegistrationPage /> },
  { path: ROUTES.faqs, element: <FaqsPage /> },
  { path: ROUTES.termsAndConditions, element: <TermsPage /> },
  { path: ROUTES.privacyPolicy, element: <PrivacyPolicyPage /> },
  { path: ROUTES.sitemap, element: <SitemapPage /> },
  { path: ROUTES.tourBooking, element: <TourBookingPage /> },
  { path: ROUTES.fixedPriceBooking, element: <FixedPriceBookingPage /> },
  { path: '*', element: <HomePage /> },
]

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: pages,
  },
])
