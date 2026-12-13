// Dashboard module ke TypeScript types
import { BookingStatus, BookingTripType, PaymentMethod, PaymentStatus } from "../booking/booking.types.js";

// Dashboard kitne waqt ka hisaab dikhata hai: pichle 7 / 30 / 90 din ya 12 mahine
export type DashboardRange = "7d" | "30d" | "90d" | "12m";

// Trend chart ka har point ek din ka hai ya ek mahine ka
export type TrendUnit = "day" | "month";

// Dinon ki range, dono din shamil, e.g. "2026-11-15" se "2026-12-14"
export interface DayWindow {
  firstDay: string;
  lastDay: string;
}

// Trend chart ka ek point: is period ka din/mahina aur pichle period ka barabar wala din/mahina
export interface TrendBucket {
  // "2026-12-14" (din) ya "2026-12" (mahina)
  key: string;
  previousKey: string;
}

// Range se bane hue asli din: yeh period, pichla period, aur chart ke points
export interface DashboardPeriods {
  unit: TrendUnit;
  current: DayWindow;
  previous: DayWindow;
  buckets: TrendBucket[];
}

// Ek period ke bare numbers. Paisa pounds me, rates 0 se 1 tak (0.82 = 82%)
export interface DashboardKpis {
  // Pending, confirmed aur completed bookings ki kul price
  revenue: number;
  // Asli bookings (quotations ke ilawa, cancelled shamil)
  bookings: number;
  averageFare: number;
  completedRides: number;
  completionRate: number;
  cancelledBookings: number;
  cancellationRate: number;
  quoteRequests: number;
  // Kitna paisa aa chuka hai aur kitna baqi hai
  collected: number;
  outstanding: number;
  collectionRate: number;
  // Alag alag customers (email se)
  customers: number;
  passengers: number;
  discountGiven: number;
  waitingCharges: number;
  // Sirf one-way rides jin ka distance pata hai
  averageTripMiles: number;
  revenuePerMile: number;
}

// Trend chart ka ek point
export interface DashboardTrendPoint {
  key: string;
  previousKey: string;
  revenue: number;
  previousRevenue: number;
  bookings: number;
  previousBookings: number;
  billableBookings: number;
  completedRides: number;
  cancelledBookings: number;
  collected: number;
  // Is din/mahine ke alag alag customers (email se)
  customers: number;
}

export interface StatusStat {
  status: BookingStatus;
  bookings: number;
  // In bookings ki kul price
  value: number;
}

export interface TripTypeStat {
  tripType: BookingTripType;
  bookings: number;
  revenue: number;
}

export interface VehicleStat {
  vehicleName: string;
  bookings: number;
  revenue: number;
  averageFare: number;
  passengers: number;
}

export interface PaymentMethodStat {
  method: PaymentMethod;
  bookings: number;
  revenue: number;
  collected: number;
}

// Ek route, e.g. "Heathrow Airport" -> "Canary Wharf"
export interface RouteStat {
  from: string;
  to: string;
  bookings: number;
  revenue: number;
}

// Customer ne pickup se kitne din pehle booking ki
export type LeadTimeBucket =
  | "same_day"
  | "next_day"
  | "2_3_days"
  | "4_7_days"
  | "8_14_days"
  | "15_30_days"
  | "over_30_days";

export interface LeadTimeStat {
  bucket: LeadTimeBucket;
  bookings: number;
}

export interface LeadTimeSummary {
  buckets: LeadTimeStat[];
  // Aadhe customers is se kam din pehle book karte hain, aadhe zyada
  medianDays: number;
}

export interface CustomerStat {
  name: string;
  email: string;
  bookings: number;
  revenue: number;
  lastPickupDate: string;
}

export interface CustomerSummary {
  totalCustomers: number;
  // Jin ki is period se pehle koi booking nahi thi
  newCustomers: number;
  // Jin ki is period se pehle bhi booking thi
  returningCustomers: number;
  // Jinhon ne isi period me 2 ya zyada bookings ki
  repeatCustomers: number;
  revenuePerCustomer: number;
  topCustomers: CustomerStat[];
}

export type ExtraKey = "meetAndGreet" | "babySeats" | "boosterSeats" | "extraLuggage" | "specialLuggage" | "wheelchair" | "pet";

export interface ExtraStat {
  extra: ExtraKey;
  // Kitni bookings me yeh extra liya gaya
  bookings: number;
}

export interface CouponStat {
  code: string;
  bookings: number;
  discount: number;
}

export interface CouponSummary {
  bookingsWithCoupon: number;
  discountGiven: number;
  activeCoupons: number;
  topCoupons: CouponStat[];
}

// Woh kaam jo admin ka intezar kar rahe hain (yeh range se nahi badalte, "abhi" ka haal hain)
export interface ActionItems {
  // Quotations jin ka pickup abhi aana hai
  quotesToAnswer: number;
  // Card payment ka intezar (status "pending")
  awaitingPayment: number;
  awaitingPaymentValue: number;
  // Aaj ya kal ka pickup jo abhi tak confirmed nahi
  unconfirmedSoon: number;
  // Pickup guzar gaya lekin booking abhi tak "confirmed" hai
  ridesToClose: number;
  // Completed rides jin ki poori payment nahi aayi
  unpaidCompletedRides: number;
  unpaidCompletedBalance: number;
  driverApplications: number;
  supplierRegistrations: number;
}

// Agle 7 din me se ek din
export interface UpcomingDay {
  day: string;
  confirmed: number;
  // Quotation ya payment ka intezar
  awaiting: number;
  // Pending + confirmed bookings ki kul price (quotations nahi)
  value: number;
}

export interface UpcomingBooking {
  id: string;
  bookingNumber: string;
  status: BookingStatus;
  customerName: string;
  pickup: string;
  dropoff: string;
  pickupDate: string;
  pickupTime: string;
  vehicleName: string;
  tripType: BookingTripType;
  tourName: string;
  total: number;
  paymentStatus: PaymentStatus;
}

export interface UpcomingSummary {
  days: UpcomingDay[];
  // Agli rides, pehle wali pehle (zyada se zyada 8)
  bookings: UpcomingBooking[];
  next7DaysRides: number;
  next7DaysValue: number;
  next30DaysValue: number;
}

export interface NetworkSummary {
  approvedDrivers: number;
  totalDrivers: number;
  approvedSuppliers: number;
  totalSuppliers: number;
  vehicleTypes: number;
  activeCoupons: number;
}

// GET /api/dashboard ka poora jawab
export interface DashboardResponse {
  range: DashboardRange;
  // Company ke time zone me aaj ka din
  today: string;
  timeZone: string;
  period: DayWindow;
  previousPeriod: DayWindow;
  trendUnit: TrendUnit;
  kpis: {
    current: DashboardKpis;
    previous: DashboardKpis;
  };
  trend: DashboardTrendPoint[];
  statuses: StatusStat[];
  tripTypes: TripTypeStat[];
  // Airport transfers ki tadaad (pending, confirmed, completed)
  airportTrips: number;
  vehicles: VehicleStat[];
  paymentMethods: PaymentMethodStat[];
  topRoutes: RouteStat[];
  // 7 rows (Monday se Sunday) x 24 columns (00:00 se 23:00): har khane me pickups
  demandHeatmap: number[][];
  leadTimes: LeadTimeSummary;
  customers: CustomerSummary;
  extras: ExtraStat[];
  coupons: CouponSummary;
  actionItems: ActionItems;
  upcoming: UpcomingSummary;
  network: NetworkSummary;
}
