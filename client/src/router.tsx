import { createBrowserRouter } from 'react-router'
import { HomePage } from './features/home/pages/HomePage'
import { RootLayout } from './shared/components/layout/RootLayout'
import { ROUTES } from './shared/constants/routes'

// Every page except the home page is loaded only when the visitor opens it (smaller first download).
// Each load function below imports one page file.
async function loadAirportDetailsPage() {
  const module = await import('./features/airports/pages/AirportDetailsPage')
  return { Component: module.AirportDetailsPage }
}

async function loadAirportRouteDetailsPage() {
  const module = await import('./features/airports/pages/AirportRouteDetailsPage')
  return { Component: module.AirportRouteDetailsPage }
}

async function loadAirportRoutesPage() {
  const module = await import('./features/airports/pages/AirportRoutesPage')
  return { Component: module.AirportRoutesPage }
}

async function loadBlogDetailsPage() {
  const module = await import('./features/blogs/pages/BlogDetailsPage')
  return { Component: module.BlogDetailsPage }
}

async function loadBlogsPage() {
  const module = await import('./features/blogs/pages/BlogsPage')
  return { Component: module.BlogsPage }
}

async function loadBookingConfirmationPage() {
  const module = await import('./features/booking/pages/BookingConfirmationPage')
  return { Component: module.BookingConfirmationPage }
}

async function loadBookingDetailsPage() {
  const module = await import('./features/booking/pages/BookingDetailsPage')
  return { Component: module.BookingDetailsPage }
}

async function loadChooseVehiclePage() {
  const module = await import('./features/booking/pages/ChooseVehiclePage')
  return { Component: module.ChooseVehiclePage }
}

async function loadCitiesPage() {
  const module = await import('./features/cities/pages/CitiesPage')
  return { Component: module.CitiesPage }
}

async function loadCityRouteDetailsPage() {
  const module = await import('./features/cities/pages/CityRouteDetailsPage')
  return { Component: module.CityRouteDetailsPage }
}

async function loadDriveWithUsPage() {
  const module = await import('./features/drivers/pages/DriveWithUsPage')
  return { Component: module.DriveWithUsPage }
}

async function loadEventDetailsPage() {
  const module = await import('./features/events/pages/EventDetailsPage')
  return { Component: module.EventDetailsPage }
}

async function loadFaqsPage() {
  const module = await import('./features/faqs/pages/FaqsPage')
  return { Component: module.FaqsPage }
}

async function loadFixedPriceBookingPage() {
  const module = await import('./features/fixedPrice/pages/FixedPriceBookingPage')
  return { Component: module.FixedPriceBookingPage }
}

async function loadPortDetailsPage() {
  const module = await import('./features/ports/pages/PortDetailsPage')
  return { Component: module.PortDetailsPage }
}

async function loadPortRouteDetailsPage() {
  const module = await import('./features/ports/pages/PortRouteDetailsPage')
  return { Component: module.PortRouteDetailsPage }
}

async function loadPortRoutesPage() {
  const module = await import('./features/ports/pages/PortRoutesPage')
  return { Component: module.PortRoutesPage }
}

async function loadStationDetailsPage() {
  const module = await import('./features/stations/pages/StationDetailsPage')
  return { Component: module.StationDetailsPage }
}

async function loadStationRouteDetailsPage() {
  const module = await import('./features/stations/pages/StationRouteDetailsPage')
  return { Component: module.StationRouteDetailsPage }
}

async function loadStationRoutesPage() {
  const module = await import('./features/stations/pages/StationRoutesPage')
  return { Component: module.StationRoutesPage }
}

async function loadSupplierRegistrationPage() {
  const module = await import('./features/suppliers/pages/SupplierRegistrationPage')
  return { Component: module.SupplierRegistrationPage }
}

async function loadTermsPage() {
  const module = await import('./features/terms/pages/TermsPage')
  return { Component: module.TermsPage }
}

async function loadPrivacyPolicyPage() {
  const module = await import('./features/privacyPolicy/pages/PrivacyPolicyPage')
  return { Component: module.PrivacyPolicyPage }
}

async function loadTourBookingPage() {
  const module = await import('./features/tours/pages/TourBookingPage')
  return { Component: module.TourBookingPage }
}

async function loadTourDetailsPage() {
  const module = await import('./features/tours/pages/TourDetailsPage')
  return { Component: module.TourDetailsPage }
}

async function loadSitemapPage() {
  const module = await import('./features/sitemap/pages/SitemapPage')
  return { Component: module.SitemapPage }
}

// Every page of the website. Unknown URLs show the home page.
// RootLayout wraps every page and scrolls to the top on each page change.
const pages = [
  { path: ROUTES.home, element: <HomePage /> },
  { path: ROUTES.chooseVehicle, lazy: loadChooseVehiclePage },
  { path: ROUTES.bookingDetails, lazy: loadBookingDetailsPage },
  { path: ROUTES.bookingConfirmation, lazy: loadBookingConfirmationPage },
  { path: ROUTES.cities, lazy: loadCitiesPage },
  { path: ROUTES.cityRouteDetails, lazy: loadCityRouteDetailsPage },
  { path: ROUTES.airportDetails, lazy: loadAirportDetailsPage },
  { path: ROUTES.airportRoutes, lazy: loadAirportRoutesPage },
  { path: ROUTES.airportRouteDetails, lazy: loadAirportRouteDetailsPage },
  { path: ROUTES.stationDetails, lazy: loadStationDetailsPage },
  { path: ROUTES.stationRoutes, lazy: loadStationRoutesPage },
  { path: ROUTES.stationRouteDetails, lazy: loadStationRouteDetailsPage },
  { path: ROUTES.portDetails, lazy: loadPortDetailsPage },
  { path: ROUTES.portRoutes, lazy: loadPortRoutesPage },
  { path: ROUTES.portRouteDetails, lazy: loadPortRouteDetailsPage },
  { path: ROUTES.tourDetails, lazy: loadTourDetailsPage },
  { path: ROUTES.eventDetails, lazy: loadEventDetailsPage },
  { path: ROUTES.blogs, lazy: loadBlogsPage },
  { path: ROUTES.blogDetails, lazy: loadBlogDetailsPage },
  { path: ROUTES.driveWithUs, lazy: loadDriveWithUsPage },
  { path: ROUTES.registerSupplier, lazy: loadSupplierRegistrationPage },
  { path: ROUTES.faqs, lazy: loadFaqsPage },
  { path: ROUTES.termsAndConditions, lazy: loadTermsPage },
  { path: ROUTES.privacyPolicy, lazy: loadPrivacyPolicyPage },
  { path: ROUTES.sitemap, lazy: loadSitemapPage },
  { path: ROUTES.tourBooking, lazy: loadTourBookingPage },
  { path: ROUTES.fixedPriceBooking, lazy: loadFixedPriceBookingPage },
  { path: '*', element: <HomePage /> },
]

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: pages,
  },
])
