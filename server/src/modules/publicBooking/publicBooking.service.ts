// Website (customer) ke liye business logic. Yeh module doosre modules ki services hi use karta hai
import { COMPANY_NAME, CURRENCY_SYMBOL } from "../../config/company.js";
import { AppError } from "../../utils/AppError.js";
import { getAirportById, getAllAirports } from "../airport/airport.service.js";
import { AirportResponse } from "../airport/airport.types.js";
import { getAllAirportRoutes } from "../airportRoute/airportRoute.service.js";
import { AirportRouteResponse } from "../airportRoute/airportRoute.types.js";
import { addBlogView, getPublishedBlogBySlug, getPublishedBlogs } from "../blog/blog.service.js";
import { BlogListItemResponse, BlogResponse } from "../blog/blog.types.js";
import {
  createBooking,
  createFixedPriceBooking,
  createTourBooking,
  getBookingByAccessToken,
} from "../booking/booking.service.js";
import {
  BookingResponse,
  CreateBookingInput,
  CreateFixedPriceBookingInput,
  CreateTourBookingInput,
  PaymentMethod,
} from "../booking/booking.types.js";
import { getAllDropdownAddresses } from "../dropdownAddress/dropdownAddress.service.js";
import { createCheckoutSession, isCardPaymentReady } from "../payment/payment.service.js";
import { getAllFaqs } from "../faq/faq.service.js";
import { getAllPartners } from "../partner/partner.service.js";
import { PartnerResponse } from "../partner/partner.types.js";
import { FaqGroupResponse } from "../faq/faq.types.js";
import { getAllCities, getCityById } from "../city/city.service.js";
import { CityResponse } from "../city/city.types.js";
import { getAllCityRoutes } from "../cityRoute/cityRoute.service.js";
import { CityRouteResponse } from "../cityRoute/cityRoute.types.js";
import { getAllPorts, getPortById } from "../port/port.service.js";
import { PortResponse } from "../port/port.types.js";
import { getAllPortRoutes } from "../portRoute/portRoute.service.js";
import { PortRouteResponse } from "../portRoute/portRoute.types.js";
import { getAllStations, getStationById } from "../station/station.service.js";
import { StationResponse } from "../station/station.types.js";
import { getAllStationRoutes } from "../stationRoute/stationRoute.service.js";
import { StationRouteResponse } from "../stationRoute/stationRoute.types.js";
import { createQuote } from "../quote/quote.service.js";
import { QuoteInput, QuoteResponse } from "../quote/quote.types.js";
import { getSettings } from "../setting/setting.service.js";
import { SettingsResponse } from "../setting/setting.types.js";
import { getTerms } from "../terms/terms.service.js";
import { TermsResponse } from "../terms/terms.types.js";
import { getPrivacyPolicy } from "../privacyPolicy/privacyPolicy.service.js";
import { PrivacyPolicyResponse } from "../privacyPolicy/privacyPolicy.types.js";
import { getAllEvents, getEventById } from "../event/event.service.js";
import { EventResponse } from "../event/event.types.js";
import { getAllTours, getTourById, getTourPriceForVehicle } from "../tour/tour.service.js";
import { TourResponse } from "../tour/tour.types.js";
import { getAllVehicles } from "../vehicle/vehicle.service.js";
import { VehicleResponse } from "../vehicle/vehicle.types.js";
import {
  CardCheckoutResponse,
  CreatePublicBookingResponse,
  PublicAirportResponse,
  PublicAirportRouteResponse,
  PublicBookingResponse,
  PublicCityResponse,
  PublicCityRouteResponse,
  PublicDropdownAddressResponse,
  PublicEventResponse,
  PublicFixedPriceVehicleResponse,
  PublicPortResponse,
  PublicPortRouteResponse,
  PublicSettingsResponse,
  PublicStationResponse,
  PublicStationRouteResponse,
  PublicTourResponse,
  PublicTourVehicleResponse,
  PublicVehicleResponse,
} from "./publicBooking.types.js";

// Server ke waqt ke hisaab se "YYYY-MM-DD HH:mm" (pickup time se compare karne ke liye)
function getNowText(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

// Guzra hua pickup time customer se nahi liya ja sakta
function checkPickupIsInFuture(pickupDate: string, pickupTime: string) {
  const pickupText = pickupDate + " " + pickupTime;
  if (pickupText <= getNowText()) {
    throw new AppError("The pickup time has already passed. Please choose a later time.", 400);
  }
}

// Admin ne "Show card payment" on kiya ho AUR Stripe keys .env me hon, tab hi card payment
function isCardPaymentOn(settings: SettingsResponse): boolean {
  return settings.pricing.showCard && isCardPaymentReady();
}

// true ho to customer abhi card se pay kar sakta hai (e.g. Stripe page band kar diya tha, ya quote approve ho gaya)
function canPayByCard(booking: BookingResponse, settings: SettingsResponse): boolean {
  if (!isCardPaymentOn(settings)) {
    return false;
  }
  if (booking.paymentMethod !== "pay_card" || booking.balanceDue <= 0) {
    return false;
  }
  // Quote request ki payment admin ke approve karne ke baad hoti hai. Cancelled / completed par payment nahi
  return booking.status === "pending" || booking.status === "confirmed";
}

// Booking ka woh hissa jo customer ko dikhana theek hai (email/phone nahi, internal fields nahi)
function toPublicBooking(booking: BookingResponse, settings: SettingsResponse): PublicBookingResponse {
  return {
    reference: booking.accessToken,
    bookingNumber: booking.bookingNumber,
    status: booking.status,
    customerName: booking.customer.name,
    tripType: booking.tripType,
    tourName: booking.tourName,
    pickup: booking.pickup,
    via: booking.via,
    dropoff: booking.dropoff,
    pickupDate: booking.pickupDate,
    pickupTime: booking.pickupTime,
    returnDate: booking.returnDate,
    returnTime: booking.returnTime,
    hourlyDuration: booking.hourlyDuration,
    passengers: booking.passengers,
    luggage: booking.luggage,
    vehicleName: booking.vehicleName,
    distanceMiles: booking.distanceMiles,
    flightNo: booking.flightNo,
    arrivalFrom: booking.arrivalFrom,
    priceLines: booking.priceLines,
    total: booking.total,
    paymentMethod: booking.paymentMethod,
    paymentStatus: booking.paymentStatus,
    amountPaid: booking.amountPaid,
    balanceDue: booking.balanceDue,
    currency: CURRENCY_SYMBOL,
    canPayByCard: canPayByCard(booking, settings),
  };
}

// Booking ki baqi raqam ke liye Stripe checkout page ka link
function startCheckout(booking: BookingResponse): Promise<string> {
  return createCheckoutSession({
    bookingId: booking.id,
    bookingNumber: booking.bookingNumber,
    accessToken: booking.accessToken,
    customerEmail: booking.customer.email,
    amount: booking.balanceDue,
  });
}

export async function getPublicSettings(): Promise<PublicSettingsResponse> {
  const settings = await getSettings();

  return {
    companyName: COMPANY_NAME,
    currency: CURRENCY_SYMBOL,
    maxPassengers: settings.general.maxPassengers,
    hourlyRateStatus: settings.general.hourlyRateStatus,
    guestLogin: settings.general.guestLogin,
    isQuotation: settings.general.isQuotation,
    cardPaymentAvailable: isCardPaymentOn(settings),
    cashPaymentAvailable: settings.pricing.showCash,
    extraPrices: {
      babySeatPrice: settings.extras.babySeatPrice,
      boosterSeatPrice: settings.extras.boosterSeatPrice,
      meetAndGreetPrice: settings.extras.meetAndGreetPrice,
      luggagePrice: settings.extras.luggagePrice,
      specialLuggagePrice: settings.extras.specialLuggagePrice,
      wheelchairPrice: settings.extras.wheelchairPrice,
      petPrice: settings.extras.petPrice,
    },
    bookingSuccessRedirectUrl: settings.general.bookingSuccessRedirectUrl,
  };
}

// Vehicles bina rates/premium ke (woh sirf server ko pata hone chahiye)
export async function getPublicVehicles(): Promise<PublicVehicleResponse[]> {
  const vehicles = await getAllVehicles();
  return vehicles.map((vehicle) => ({
    id: vehicle.id,
    name: vehicle.name,
    description: vehicle.description,
    passengerCapacity: vehicle.passengerCapacity,
    luggageCapacity: vehicle.luggageCapacity,
    handLuggageCapacity: vehicle.handLuggageCapacity,
    imageUrl: vehicle.imageUrl,
  }));
}

// Airport ka woh hissa jo website ko chahiye (photos ke sirf links, file names nahi)
// Vehicles ki apni tarteeb me, sirf wohi jin ki is jagah (airport / station / port) ke liye price set hai
function buildFixedPriceVehicles(
  prices: { vehicleId: string; price: number }[],
  vehicles: VehicleResponse[]
): PublicFixedPriceVehicleResponse[] {
  const pricedVehicles: PublicFixedPriceVehicleResponse[] = [];
  for (const vehicle of vehicles) {
    const priceItem = prices.find((item) => item.vehicleId === vehicle.id);
    if (priceItem) {
      pricedVehicles.push({
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        description: vehicle.description,
        passengerCapacity: vehicle.passengerCapacity,
        luggageCapacity: vehicle.luggageCapacity,
        handLuggageCapacity: vehicle.handLuggageCapacity,
        imageUrl: vehicle.imageUrl,
        price: priceItem.price,
      });
    }
  }
  return pricedVehicles;
}

// Route ka woh hissa jo website ko chahiye (address aur vehicles ki prices)
function toPublicAirportRoute(route: AirportRouteResponse, vehicles: VehicleResponse[]): PublicAirportRouteResponse {
  const imageUrls: string[] = [];
  for (const image of route.images) {
    imageUrls.push(image.url);
  }

  return {
    id: route.id,
    name: route.name,
    description: route.description,
    address: route.address,
    imageUrls: imageUrls,
    vehicles: buildFixedPriceVehicles(route.prices, vehicles),
  };
}

// Airport ko us ki routes ke saath website ke format me badalta hai
function toPublicAirport(
  airport: AirportResponse,
  airportRoutes: AirportRouteResponse[],
  vehicles: VehicleResponse[]
): PublicAirportResponse {
  const imageUrls: string[] = [];
  for (const image of airport.images) {
    imageUrls.push(image.url);
  }

  // Sirf is airport ki apni routes
  const routes: PublicAirportRouteResponse[] = [];
  for (const route of airportRoutes) {
    if (route.airportId === airport.id) {
      routes.push(toPublicAirportRoute(route, vehicles));
    }
  }

  return {
    id: airport.id,
    name: airport.name,
    address: airport.address,
    imageUrls: imageUrls,
    routes: routes,
  };
}

// Home page ke "Airports" section ke liye airports (naam, photos aur routes)
export async function getPublicAirports(): Promise<PublicAirportResponse[]> {
  const airports = await getAllAirports();
  const airportRoutes = await getAllAirportRoutes();
  const vehicles = await getAllVehicles();
  return airports.map((airport) => toPublicAirport(airport, airportRoutes, vehicles));
}

// Airport ke detail page ke liye ek airport (na mile to 404)
export async function getPublicAirport(id: string): Promise<PublicAirportResponse> {
  const airport = await getAirportById(id);
  const airportRoutes = await getAllAirportRoutes();
  const vehicles = await getAllVehicles();
  return toPublicAirport(airport, airportRoutes, vehicles);
}


// Port route ka woh hissa jo website ko chahiye (address aur vehicles ki prices)
function toPublicPortRoute(route: PortRouteResponse, vehicles: VehicleResponse[]): PublicPortRouteResponse {
  const imageUrls: string[] = [];
  for (const image of route.images) {
    imageUrls.push(image.url);
  }

  return {
    id: route.id,
    name: route.name,
    description: route.description,
    address: route.address,
    imageUrls: imageUrls,
    vehicles: buildFixedPriceVehicles(route.prices, vehicles),
  };
}

// Port ko us ki routes ke saath website ke format me badalta hai
function toPublicPort(
  port: PortResponse,
  portRoutes: PortRouteResponse[],
  vehicles: VehicleResponse[]
): PublicPortResponse {
  const imageUrls: string[] = [];
  for (const image of port.images) {
    imageUrls.push(image.url);
  }

  // Sirf is port ki apni routes
  const routes: PublicPortRouteResponse[] = [];
  for (const route of portRoutes) {
    if (route.portId === port.id) {
      routes.push(toPublicPortRoute(route, vehicles));
    }
  }

  return {
    id: port.id,
    name: port.name,
    address: port.address,
    imageUrls: imageUrls,
    routes: routes,
  };
}

// Home page ke "Ports" section ke liye ports (naam, photos aur routes)
export async function getPublicPorts(): Promise<PublicPortResponse[]> {
  const ports = await getAllPorts();
  const portRoutes = await getAllPortRoutes();
  const vehicles = await getAllVehicles();
  return ports.map((port) => toPublicPort(port, portRoutes, vehicles));
}

// Port ke detail page ke liye ek port (na mile to 404)
export async function getPublicPort(id: string): Promise<PublicPortResponse> {
  const port = await getPortById(id);
  const portRoutes = await getAllPortRoutes();
  const vehicles = await getAllVehicles();
  return toPublicPort(port, portRoutes, vehicles);
}


// City route ka woh hissa jo website ko chahiye (drop-off location aur vehicles ki prices)
function toPublicCityRoute(route: CityRouteResponse, vehicles: VehicleResponse[]): PublicCityRouteResponse {
  const imageUrls: string[] = [];
  for (const image of route.images) {
    imageUrls.push(image.url);
  }

  return {
    id: route.id,
    name: route.name,
    address: route.address,
    imageUrls: imageUrls,
    vehicles: buildFixedPriceVehicles(route.prices, vehicles),
  };
}

// City ko us ki routes ke saath website ke format me badalta hai
function toPublicCity(
  city: CityResponse,
  cityRoutes: CityRouteResponse[],
  vehicles: VehicleResponse[]
): PublicCityResponse {
  const imageUrls: string[] = [];
  for (const image of city.images) {
    imageUrls.push(image.url);
  }

  // Sirf is city ki apni routes
  const routes: PublicCityRouteResponse[] = [];
  for (const route of cityRoutes) {
    if (route.cityId === city.id) {
      routes.push(toPublicCityRoute(route, vehicles));
    }
  }

  return {
    id: city.id,
    name: city.name,
    address: city.address,
    description: city.description,
    imageUrls: imageUrls,
    routes: routes,
  };
}

// Home page ke "City to city" section ke liye cities (naam, photos aur routes)
export async function getPublicCities(): Promise<PublicCityResponse[]> {
  const cities = await getAllCities();
  const cityRoutes = await getAllCityRoutes();
  const vehicles = await getAllVehicles();
  return cities.map((city) => toPublicCity(city, cityRoutes, vehicles));
}

// City ke detail page ke liye ek city (na mile to 404)
export async function getPublicCity(id: string): Promise<PublicCityResponse> {
  const city = await getCityById(id);
  const cityRoutes = await getAllCityRoutes();
  const vehicles = await getAllVehicles();
  return toPublicCity(city, cityRoutes, vehicles);
}

// Station route ka woh hissa jo website ko chahiye (address aur vehicles ki prices)
function toPublicStationRoute(route: StationRouteResponse, vehicles: VehicleResponse[]): PublicStationRouteResponse {
  const imageUrls: string[] = [];
  for (const image of route.images) {
    imageUrls.push(image.url);
  }

  return {
    id: route.id,
    name: route.name,
    description: route.description,
    address: route.address,
    imageUrls: imageUrls,
    vehicles: buildFixedPriceVehicles(route.prices, vehicles),
  };
}

// Station ko us ki routes ke saath website ke format me badalta hai
function toPublicStation(
  station: StationResponse,
  stationRoutes: StationRouteResponse[],
  vehicles: VehicleResponse[]
): PublicStationResponse {
  const imageUrls: string[] = [];
  for (const image of station.images) {
    imageUrls.push(image.url);
  }

  // Sirf is station ki apni routes
  const routes: PublicStationRouteResponse[] = [];
  for (const route of stationRoutes) {
    if (route.stationId === station.id) {
      routes.push(toPublicStationRoute(route, vehicles));
    }
  }

  return {
    id: station.id,
    name: station.name,
    address: station.address,
    imageUrls: imageUrls,
    routes: routes,
  };
}

// Home page ke "Stations" section ke liye stations (naam, photos aur routes)
export async function getPublicStations(): Promise<PublicStationResponse[]> {
  const stations = await getAllStations();
  const stationRoutes = await getAllStationRoutes();
  const vehicles = await getAllVehicles();
  return stations.map((station) => toPublicStation(station, stationRoutes, vehicles));
}

// Station ke detail page ke liye ek station (na mile to 404)
export async function getPublicStation(id: string): Promise<PublicStationResponse> {
  const station = await getStationById(id);
  const stationRoutes = await getAllStationRoutes();
  const vehicles = await getAllVehicles();
  return toPublicStation(station, stationRoutes, vehicles);
}

// Home page ke "FAQ" section ke liye sawal aur jawab
export async function getPublicFaqs(): Promise<FaqGroupResponse[]> {
  return getAllFaqs();
}

// Terms & Conditions page ke sections
export async function getPublicTerms(): Promise<TermsResponse> {
  return getTerms();
}

// Tour ka woh hissa jo website ko chahiye: photos ke links aur har vehicle ki price
function toPublicTour(tour: TourResponse, vehicles: VehicleResponse[]): PublicTourResponse {
  const imageUrls: string[] = [];
  for (const image of tour.images) {
    imageUrls.push(image.url);
  }

  // Vehicles ki apni tarteeb me, sirf wohi jin ki is tour ke liye price set hai
  const tourVehicles: PublicTourVehicleResponse[] = [];
  for (const vehicle of vehicles) {
    const vehiclePrice = getTourPriceForVehicle(tour, vehicle.id);
    if (vehiclePrice !== null) {
      tourVehicles.push({
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        description: vehicle.description,
        passengerCapacity: vehicle.passengerCapacity,
        luggageCapacity: vehicle.luggageCapacity,
        handLuggageCapacity: vehicle.handLuggageCapacity,
        imageUrl: vehicle.imageUrl,
        price: vehiclePrice,
      });
    }
  }

  let startingPrice = 0;
  for (const tourVehicle of tourVehicles) {
    if (startingPrice === 0 || tourVehicle.price < startingPrice) {
      startingPrice = tourVehicle.price;
    }
  }

  return {
    id: tour.id,
    title: tour.title,
    description: tour.description,
    imageUrls: imageUrls,
    pricingType: tour.pricingType,
    vehicles: tourVehicles,
    startingPrice: startingPrice,
    startDate: tour.startDate,
    endDate: tour.endDate,
    durationDays: tour.durationDays,
    itinerary: tour.itinerary,
  };
}

// Home page ke "Tours" section ke liye tours (jin ki kam az kam ek vehicle ki price set ho)
export async function getPublicTours(): Promise<PublicTourResponse[]> {
  const tours = await getAllTours();
  const vehicles = await getAllVehicles();

  const publicTours: PublicTourResponse[] = [];
  for (const tour of tours) {
    const publicTour = toPublicTour(tour, vehicles);
    if (publicTour.vehicles.length > 0) {
      publicTours.push(publicTour);
    }
  }
  return publicTours;
}

// Tour ke detail page ke liye ek tour (na mile to 404)
export async function getPublicTour(id: string): Promise<PublicTourResponse> {
  const tour = await getTourById(id);
  const vehicles = await getAllVehicles();
  return toPublicTour(tour, vehicles);
}

// Event ka woh hissa jo website ko chahiye (photos ke sirf links, file names nahi)
function toPublicEvent(event: EventResponse, vehicles: VehicleResponse[]): PublicEventResponse {
  const imageUrls: string[] = [];
  for (const image of event.images) {
    imageUrls.push(image.url);
  }

  return {
    id: event.id,
    name: event.name,
    address: event.address,
    description: event.description,
    imageUrls: imageUrls,
    vehicles: buildFixedPriceVehicles(event.prices, vehicles),
  };
}

// Home page ke "Events" carousel ke liye events. Jin ki location set nahi, wo nahi dikhte
export async function getPublicEvents(): Promise<PublicEventResponse[]> {
  const events = await getAllEvents();
  const vehicles = await getAllVehicles();
  const publicEvents: PublicEventResponse[] = [];
  for (const event of events) {
    if (event.address !== "") {
      publicEvents.push(toPublicEvent(event, vehicles));
    }
  }
  return publicEvents;
}

// Event ke detail page ke liye ek event (na mile to 404)
export async function getPublicEvent(id: string): Promise<PublicEventResponse> {
  const event = await getEventById(id);
  const vehicles = await getAllVehicles();
  return toPublicEvent(event, vehicles);
}

// Website ke "Blogs" ke liye published blogs (content ke baghair)
export async function getPublicBlogs(): Promise<BlogListItemResponse[]> {
  return getPublishedBlogs();
}

// Blog ka page khulne par ek view gina jata hai
export async function countPublicBlogView(slug: string): Promise<void> {
  await addBlogView(slug);
}

// Blog ke page ke liye ek published blog (slug se)
export async function getPublicBlog(slug: string): Promise<BlogResponse> {
  return getPublishedBlogBySlug(slug);
}

// Airports / stations ki list (booking form ke suggestions ke liye), bina charges ke
export async function getPublicDropdownAddresses(): Promise<PublicDropdownAddressResponse[]> {
  const addresses = await getAllDropdownAddresses();
  return addresses.map((address) => ({ address: address.address, type: address.type }));
}

export async function getPublicQuote(input: QuoteInput): Promise<QuoteResponse> {
  checkPickupIsInFuture(input.pickupDate, input.pickupTime);
  return createQuote(input);
}

// Customer ki chuni hui payment admin ne on ki honi chahiye
function checkPaymentMethodIsOn(paymentMethod: string, settings: SettingsResponse) {
  if (paymentMethod === "pay_card" && !isCardPaymentOn(settings)) {
    throw new AppError("Card payment is not available right now. Please choose another way to pay.", 400);
  }
  if (paymentMethod === "pay_cash" && !settings.pricing.showCash) {
    throw new AppError("Pay in car is not available right now. Please choose another way to pay.", 400);
  }
}

// Card booking: abhi Stripe par payment, aur uska link wapas deta hai. Baqi sab ke liye "".
// Quote request (quotation mode) ki payment approve hone ke baad hoti hai
async function startCheckoutIfNeeded(booking: BookingResponse, paymentMethod: PaymentMethod): Promise<string> {
  if (paymentMethod !== "pay_card" || booking.status !== "pending") {
    return "";
  }
  try {
    return await startCheckout(booking);
  } catch (error) {
    // Booking save ho chuki hai. Customer thank-you page par "Pay now" se dobara try kar sakta hai
    console.log("Stripe checkout could not be started for booking " + booking.bookingNumber, error);
    return "";
  }
}

// Customer ki booking. Price server khud nikalta hai (createBooking ke andar).
// Card payment ho to Stripe checkout ka link bhi wapas jata hai (customer ko wahan bhejna hai)
export async function createPublicBooking(input: CreateBookingInput): Promise<CreatePublicBookingResponse> {
  const settings = await getSettings();

  if (!settings.general.guestLogin) {
    throw new AppError("Please log in to make a booking", 403);
  }
  checkPaymentMethodIsOn(input.paymentMethod, settings);
  checkPickupIsInFuture(input.quote.pickupDate, input.quote.pickupTime);

  // Bags gaari me aane chahiye (passengers ki check quote khud karta hai)
  const vehicles = await getAllVehicles();
  const chosenVehicle = vehicles.find((vehicle) => vehicle.id === input.vehicleId);
  if (chosenVehicle && input.luggage > chosenVehicle.luggageCapacity) {
    throw new AppError(`This vehicle takes up to ${chosenVehicle.luggageCapacity} large bags. Please choose a bigger vehicle.`, 400);
  }

  // Website se aane wali booking kisi account se judi nahi hoti (customer accounts Phase 12 me)
  const booking = await createBooking({
    ...input,
    customer: { ...input.customer, customerId: "" },
  });

  const checkoutUrl = await startCheckoutIfNeeded(booking, input.paymentMethod);

  return {
    booking: toPublicBooking(booking, settings),
    checkoutUrl: checkoutUrl,
  };
}

// Customer ki tour booking. Price server khud tour se nikalta hai (createTourBooking ke andar)
export async function createPublicTourBooking(input: CreateTourBookingInput): Promise<CreatePublicBookingResponse> {
  const settings = await getSettings();

  if (!settings.general.guestLogin) {
    throw new AppError("Please log in to make a booking", 403);
  }
  checkPaymentMethodIsOn(input.paymentMethod, settings);
  checkPickupIsInFuture(input.tourDate, input.pickupTime);

  const booking = await createTourBooking({
    ...input,
    customer: { ...input.customer, customerId: "" },
  });

  const checkoutUrl = await startCheckoutIfNeeded(booking, input.paymentMethod);

  return {
    booking: toPublicBooking(booking, settings),
    checkoutUrl: checkoutUrl,
  };
}

// Customer ki fixed price booking (airport route, station route ya port route). Price server khud nikalta hai (createFixedPriceBooking ke andar)
export async function createPublicFixedPriceBooking(input: CreateFixedPriceBookingInput): Promise<CreatePublicBookingResponse> {
  const settings = await getSettings();

  if (!settings.general.guestLogin) {
    throw new AppError("Please log in to make a booking", 403);
  }
  checkPaymentMethodIsOn(input.paymentMethod, settings);
  checkPickupIsInFuture(input.date, input.pickupTime);

  const booking = await createFixedPriceBooking({
    ...input,
    customer: { ...input.customer, customerId: "" },
  });

  const checkoutUrl = await startCheckoutIfNeeded(booking, input.paymentMethod);

  return {
    booking: toPublicBooking(booking, settings),
    checkoutUrl: checkoutUrl,
  };
}

// GET /api/public/bookings/:reference: thank-you page ki booking (secret code se)
export async function getPublicBooking(reference: string): Promise<PublicBookingResponse> {
  const booking = await getBookingByAccessToken(reference);
  const settings = await getSettings();
  return toPublicBooking(booking, settings);
}

// POST /api/public/bookings/:reference/checkout: "Pay now" button, naya Stripe checkout page
export async function startPublicCardPayment(reference: string): Promise<CardCheckoutResponse> {
  const booking = await getBookingByAccessToken(reference);
  const settings = await getSettings();

  if (!canPayByCard(booking, settings)) {
    throw new AppError("This booking does not need a card payment.", 400);
  }

  const checkoutUrl = await startCheckout(booking);
  return { checkoutUrl: checkoutUrl };
}

// Privacy Policy page ke sections
export async function getPublicPrivacyPolicy(): Promise<PrivacyPolicyResponse> {
  return getPrivacyPolicy();
}

// Home page ke "Partner With Us" section ke liye partners (naam + logo)
export async function getPublicPartners(): Promise<PartnerResponse[]> {
  return getAllPartners();
}
