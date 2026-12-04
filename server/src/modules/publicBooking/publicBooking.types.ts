// Website (customer) ke liye public APIs ke TypeScript types.
// Yahan sirf woh fields hain jo customer ko dikhane mein koi harj nahi (koi charges/internal settings nahi)
import { DiscountType } from "../setting/setting.types.js";
import { TourItineraryDay } from "../tour/tour.types.js";

export interface PublicSettingsResponse {
  companyName: string;
  currency: string;
  maxPassengers: number;
  // false ho to "By the hour" tab website par nahi dikhta
  hourlyRateStatus: boolean;
  // false ho to bina login booking nahi ho sakti (customer accounts Phase 12 me)
  guestLogin: boolean;
  // true ho to booking ek quote request hai, admin approve karega
  isQuotation: boolean;
  // Admin ne "Show card payment" on kiya ho aur Stripe keys lagi hon to card se pay ho sakta hai
  cardPaymentAvailable: boolean;
  // Admin ne "Pay in car" on kiya ho to driver ko payment ho sakti hai
  cashPaymentAvailable: boolean;
  extraPrices: {
    babySeatPrice: number;
    boosterSeatPrice: number;
    meetAndGreetPrice: number;
    luggagePrice: number;
    specialLuggagePrice: number;
    wheelchairPrice: number;
    petPrice: number;
  };
  // Sirf dikhane ke liye kata hua (crossed-out) price
  pretendDiscountType: DiscountType;
  pretendDiscountValue: number;
  // Booking ke baad customer ko yahan bhejna hai ("" = hamara apna thank-you page)
  bookingSuccessRedirectUrl: string;
}

export interface PublicVehicleResponse {
  id: string;
  name: string;
  description: string;
  passengerCapacity: number;
  luggageCapacity: number;
  handLuggageCapacity: number;
  imageUrl: string;
}

// Ek vehicle ki puri detail aur is jagah (airport / station / port) ki fixed price
export interface PublicFixedPriceVehicleResponse {
  vehicleId: string;
  vehicleName: string;
  description: string;
  passengerCapacity: number;
  luggageCapacity: number;
  handLuggageCapacity: number;
  imageUrl: string;
  price: number;
}

// Airport ki ek route jaisi website par dikhti hai (address aur har vehicle ki fixed price ke saath)
export interface PublicAirportRouteResponse {
  id: string;
  name: string;
  description: string;
  address: string;
  // Photos ke links, e.g. ["/uploads/airport-routes/1700000000-123.jpg"] (pehli photo card par dikhti hai)
  imageUrls: string[];
  // Sirf wohi vehicles jin ki is route ke liye price set hai
  vehicles: PublicFixedPriceVehicleResponse[];
}

// Airport jaisi website ke home page par dikhti hai
export interface PublicAirportResponse {
  id: string;
  name: string;
  // Airport ka Google Maps address ("" ho sakta hai). Booking me pickup isi area tak limit hota hai
  address: string;
  // Photos ke links, e.g. ["/uploads/airports/1700000000-123.jpg"] (pehli photo card par dikhti hai)
  imageUrls: string[];
  // Is airport ki saari routes
  routes: PublicAirportRouteResponse[];
}

// Station ki ek route jaisi website par dikhti hai (address aur har vehicle ki fixed price ke saath)
export interface PublicStationRouteResponse {
  id: string;
  name: string;
  description: string;
  address: string;
  // Photos ke links, e.g. ["/uploads/station-routes/1700000000-123.jpg"] (pehli photo card par dikhti hai)
  imageUrls: string[];
  // Sirf wohi vehicles jin ki is route ke liye price set hai
  vehicles: PublicFixedPriceVehicleResponse[];
}

// Station jaisi website ke home page par dikhti hai
export interface PublicStationResponse {
  id: string;
  name: string;
  // Station ka Google Maps address ("" ho sakta hai). Booking me pickup isi area tak limit hota hai
  address: string;
  // Photos ke links, e.g. ["/uploads/stations/1700000000-123.jpg"] (pehli photo card par dikhti hai)
  imageUrls: string[];
  // Is station ki saari routes
  routes: PublicStationRouteResponse[];
}

export interface PublicDropdownAddressResponse {
  address: string;
  type: "address" | "airport" | "station";
}

// Tour ki ek vehicle ki price (website par tour ke detail page par)
export interface PublicTourVehicleResponse {
  vehicleId: string;
  vehicleName: string;
  description: string;
  passengerCapacity: number;
  luggageCapacity: number;
  handLuggageCapacity: number;
  imageUrl: string;
  price: number;
}

// Event jaisa website par dikhta hai
export interface PublicEventResponse {
  id: string;
  name: string;
  // Event ka Google Maps address (customer ko yahin drop kiya jaata hai)
  address: string;
  description: string;
  // Photos ke links, e.g. ["/uploads/events/1700000000-123.jpg"]
  imageUrls: string[];
  // Sirf wo vehicles jin ki is event ke liye price set hai (full details + fixed price)
  vehicles: PublicFixedPriceVehicleResponse[];
}

// Tour jaisa website par dikhta hai
export interface PublicTourResponse {
  id: string;
  title: string;
  description: string;
  // Photos ke links, e.g. ["/uploads/tours/1700000000-123.jpg"] (pehli photo card par dikhti hai)
  imageUrls: string[];
  // "per_vehicle" ya "fixed" (fixed me har vehicle ki price ek hi hoti hai)
  pricingType: "per_vehicle" | "fixed";
  // Sirf wohi vehicles jin ki is tour ke liye price set hai (fixed tour me sab vehicles)
  vehicles: PublicTourVehicleResponse[];
  // Sab se kam price (card par "From £...")
  startingPrice: number;
  // "YYYY-MM-DD" ya "" (date set nahi)
  startDate: string;
  endDate: string;
  durationDays: number;
  // Din-ba-din jagahein (pehla din = Day 1)
  itinerary: TourItineraryDay[];
}

// Port ki ek route jaisi website par dikhti hai (address aur har vehicle ki fixed price ke saath)
export interface PublicPortRouteResponse {
  id: string;
  name: string;
  description: string;
  address: string;
  // Photos ke links, e.g. ["/uploads/port-routes/1700000000-123.jpg"] (pehli photo card par dikhti hai)
  imageUrls: string[];
  // Sirf wohi vehicles jin ki is route ke liye price set hai
  vehicles: PublicFixedPriceVehicleResponse[];
}

// Port jaisi website ke home page par dikhti hai
export interface PublicPortResponse {
  id: string;
  name: string;
  // Port ka Google Maps address ("" ho sakta hai). Booking me pickup isi area tak limit hota hai
  address: string;
  // Photos ke links, e.g. ["/uploads/ports/1700000000-123.jpg"] (pehli photo card par dikhti hai)
  imageUrls: string[];
  // Is port ki saari routes
  routes: PublicPortRouteResponse[];
}

// City ki ek route jaisi website par dikhti hai (drop-off location aur har vehicle ki fixed price ke saath)
export interface PublicCityRouteResponse {
  id: string;
  name: string;
  // Drop-off location (Google Maps address)
  address: string;
  // Sirf wohi vehicles jin ki is route ke liye price set hai
  vehicles: PublicFixedPriceVehicleResponse[];
}

// City jaisi website par dikhti hai
export interface PublicCityResponse {
  id: string;
  name: string;
  // City ki location (Google Maps address). Isi se route ka pickup shuru hota hai
  address: string;
  description: string;
  // Photos ke links, e.g. ["/uploads/cities/1700000000-123.jpg"]
  imageUrls: string[];
  // Is city ki saari routes
  routes: PublicCityRouteResponse[];
}

// Booking ke baad customer ko wapas jaane wali summary (thank-you page ke liye)
export interface PublicBookingResponse {
  // Thank-you link ka secret code (?ref=...)
  reference: string;
  bookingNumber: string;
  status: string;
  customerName: string;
  tripType: string;
  // Tour booking me tour ka naam, baqi me ""
  tourName: string;
  pickup: string;
  via: string[];
  dropoff: string;
  pickupDate: string;
  pickupTime: string;
  returnDate: string;
  returnTime: string;
  hourlyDuration: number;
  passengers: number;
  luggage: number;
  vehicleName: string;
  distanceMiles: number;
  flightNo: string;
  arrivalFrom: string;
  priceLines: { label: string; amount: number }[];
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  amountPaid: number;
  balanceDue: number;
  currency: string;
  // true ho to thank-you page par "Pay now" (card) button dikhta hai
  canPayByCard: boolean;
}

// POST /api/public/bookings ka jawab
export interface CreatePublicBookingResponse {
  booking: PublicBookingResponse;
  // Stripe checkout page ka link. "" = abhi card payment nahi (pay in car, quote request, ya Stripe error)
  checkoutUrl: string;
}

// "Pay now" ka jawab
export interface CardCheckoutResponse {
  checkoutUrl: string;
}
