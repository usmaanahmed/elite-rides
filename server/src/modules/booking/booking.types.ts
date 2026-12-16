// Booking module ke TypeScript types
import { Types } from "mongoose";
import { QuoteExtras, QuoteInput, QuoteLine, TripType } from "../quote/quote.types.js";

export type BookingStatus = "quote_requested" | "pending" | "confirmed" | "completed" | "cancelled";
// pay_card = card se online (Stripe). pay_cash sirf purani bookings me hai, nai booking me nahi banti
export type PaymentMethod = "pay_card" | "pay_cash";
export type PaymentStatus = "pending" | "partially_paid" | "paid";

// Booking ka trip type: quote wale teen types ya "tour"
export type BookingTripType = TripType | "tour";

export interface BookingCustomer {
  name: string;
  email: string;
  phone: string;
  // Registered customer ki id (Phase 12). Guest booking me ""
  customerId: string;
}

// Booking banane ki request (validation ke baad)
export interface CreateBookingInput {
  // Journey ki details, bilkul quote wali
  quote: QuoteInput;
  // Kis vehicle ki booking hai (quote.vehicleId yahan se set hota hai)
  vehicleId: string;
  customer: BookingCustomer;
  luggage: number;
  flightNo: string;
  arrivalFrom: string;
  paymentMethod: PaymentMethod;
  notes: string;
}

// Tour booking banane ki request (validation ke baad)
export interface CreateTourBookingInput {
  tourId: string;
  vehicleId: string;
  // "YYYY-MM-DD" aur "HH:mm"
  tourDate: string;
  pickupTime: string;
  // Customer ko kahan se uthana hai
  pickup: string;
  passengers: number;
  luggage: number;
  customer: BookingCustomer;
  paymentMethod: PaymentMethod;
  notes: string;
}

// Fixed price kahan se aati hai. Nayi jagah (e.g. port) yahan aur booking.service ke getFixedPriceSource me jud sakti hai
export type FixedPriceSourceType = "airportRoute" | "stationRoute" | "portRoute" | "cityRoute" | "event";

// Fixed price booking banane ki request (validation ke baad). Price frontend se nahi aati, server khud nikalta hai
export interface CreateFixedPriceBookingInput {
  sourceType: FixedPriceSourceType;
  // Airport route, station route ya port route ki id (sourceType ke hisaab se)
  sourceId: string;
  vehicleId: string;
  // "YYYY-MM-DD" aur "HH:mm"
  date: string;
  pickupTime: string;
  pickup: string;
  dropoff: string;
  passengers: number;
  luggage: number;
  customer: BookingCustomer;
  paymentMethod: PaymentMethod;
  notes: string;
}

// Booking jaisi database me save hoti hai
export interface BookingRecord {
  _id: Types.ObjectId;
  bookingNumber: string;
  status: BookingStatus;
  customer: BookingCustomer;
  tripType: BookingTripType;
  // Tour booking me tour ki id aur naam, baqi me ""
  tourId: string;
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
  vehicleId: string;
  vehicleName: string;
  extras: QuoteExtras;
  flightNo: string;
  arrivalFrom: string;
  distanceMiles: number;
  // Price breakdown ka snapshot: baad me rates badlen to bhi purani booking ki price nahi badalti
  priceLines: QuoteLine[];
  total: number;
  couponCode: string;
  couponDiscount: number;
  // true ho to coupon ka usedCount pehle hi barh chuka hai (dobara nahi barhta)
  couponUsageRecorded: boolean;
  waitingMinutes: number;
  waitingCharge: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  amountPaid: number;
  // Stripe ke payment ids jo is booking par lag chuke hain
  cardPaymentIds: string[];
  notes: string;
  // Customer ke thank-you link ka secret code
  accessToken: string;
  createdAt: Date;
}

// Database me nayi booking save karne ka data
export type NewBookingData = Omit<BookingRecord, "_id" | "createdAt">;

// Booking jaisi frontend ko bheji jaati hai
export interface BookingResponse extends Omit<BookingRecord, "_id" | "createdAt" | "couponUsageRecorded"> {
  id: string;
  // total - amountPaid
  balanceDue: number;
  createdAt: string;
}

// Bookings list ke filters (sab optional, khaali string = filter nahi)
export interface BookingListQuery {
  search: string;
  status: string;
  paymentStatus: string;
  // Pickup date ki range "YYYY-MM-DD"
  dateFrom: string;
  dateTo: string;
  page: number;
  limit: number;
}

export interface BookingListResponse {
  items: BookingResponse[];
  total: number;
  page: number;
  limit: number;
}

// Dashboard / reports ke liye booking ka chhota roop (sirf woh fields jo hisaab me lagti hain)
export interface ReportBooking {
  id: string;
  bookingNumber: string;
  status: BookingStatus;
  customerName: string;
  customerEmail: string;
  tripType: BookingTripType;
  tourName: string;
  pickup: string;
  dropoff: string;
  // "YYYY-MM-DD" aur "HH:mm"
  pickupDate: string;
  pickupTime: string;
  passengers: number;
  vehicleName: string;
  extras: QuoteExtras;
  flightNo: string;
  distanceMiles: number;
  total: number;
  couponCode: string;
  couponDiscount: number;
  waitingCharge: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  amountPaid: number;
  // Booking kis din bani, company ke time zone me "YYYY-MM-DD"
  createdDay: string;
}
