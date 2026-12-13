// Every URL of the website lives here, so a path only ever needs to change in one place
export const ROUTES = {
  home: '/',
  // Booking step 2: prices for every vehicle
  chooseVehicle: '/booking/vehicles',
  // Booking step 3: extras, passenger details, coupon and payment
  bookingDetails: '/booking/details',
  // After booking: thank-you page
  bookingConfirmation: '/booking/confirmation',
  // All cities with all their routes (the "View more" page of the City to city section)
  cities: '/cities',
  // One city route: photos, city, map and vehicles with prices (build the link with buildCityRouteLink)
  cityRouteDetails: '/city-routes/:routeId',
  // One airport: photos, description and address (build the link with buildAirportLink)
  airportDetails: '/airports/:airportId',
  // All routes of all airports (the "View all" page)
  airportRoutes: '/airport-routes',
  // One airport route: photos, description, map and vehicles with prices (build the link with buildAirportRouteLink)
  airportRouteDetails: '/airport-routes/:routeId',
  // One station: photos and all its routes (build the link with buildStationLink)
  stationDetails: '/stations/:stationId',
  // All routes of all stations (the "View all" page)
  stationRoutes: '/station-routes',
  // One station route: photos, description, map and vehicles with prices (build the link with buildStationRouteLink)
  stationRouteDetails: '/station-routes/:routeId',
  // One port: photos and all its routes (build the link with buildPortLink)
  portDetails: '/ports/:portId',
  // All routes of all ports (the "View all" page)
  portRoutes: '/port-routes',
  // One port route: photos, description, map and vehicles with prices (build the link with buildPortRouteLink)
  portRouteDetails: '/port-routes/:routeId',
  // One tour: photos, description, vehicles with prices, date and time (build the link with buildTourLink)
  tourDetails: '/tours/:tourId',
  // One event: photos, description and a map from the customer's pickup to the event (build the link with buildEventLink)
  eventDetails: '/events/:eventId',
  // All published blogs
  blogs: '/blogs',
  // One blog (build the link with buildBlogLink)
  blogDetails: '/blogs/:slug',
  // All FAQs (every heading with all its questions)
  faqs: '/faqs',
  // Terms & Conditions (sections written in the admin panel)
  termsAndConditions: '/terms-and-conditions',
  // Privacy Policy (sections written in the admin panel)
  privacyPolicy: '/privacy-policy',
  // Sitemap: a link to every page of the website
  sitemap: '/sitemap',
  // "Drive with us": driver application form
  driveWithUs: '/drive-with-us',
  // "Register as a supplier": supplier account registration form
  registerSupplier: '/register-as-supplier',
  // Tour booking step 2: passenger details and payment
  tourBooking: '/tour-booking',
  // Booking page for anything with a fixed price (airport vehicles now, more later)
  fixedPriceBooking: '/fixed-price-booking',
}
