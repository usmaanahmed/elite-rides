import type { BookingStatus, BookingTripType, PaymentMethod, PaymentStatus } from '../../bookings/types/booking'

// Types for the dashboard, exactly as the server sends them (GET /api/dashboard)

// The period the dashboard covers
export type DateRange = '7d' | '30d' | '90d' | '12m'

// Each point on the trend chart is one day or one month
export type TrendUnit = 'day' | 'month'

// A range of days, both days included, e.g. "2026-11-15" to "2026-12-14"
export type DayWindow = {
  firstDay: string
  lastDay: string
}

// The headline numbers for one period. Money is in pounds, rates go from 0 to 1 (0.82 = 82%).
export type DashboardKpis = {
  // Total price of pending, confirmed and completed bookings
  revenue: number
  // Real bookings: quotes left out, cancelled ones included
  bookings: number
  averageFare: number
  completedRides: number
  completionRate: number
  cancelledBookings: number
  cancellationRate: number
  quoteRequests: number
  collected: number
  outstanding: number
  collectionRate: number
  // Different customers (by email)
  customers: number
  passengers: number
  discountGiven: number
  waitingCharges: number
  // From one-way rides with a known distance
  averageTripMiles: number
  revenuePerMile: number
}

// One point on the trend chart
export type TrendPoint = {
  // "2026-12-14" for a day, "2026-12" for a month
  key: string
  // The matching day or month in the previous period
  previousKey: string
  revenue: number
  previousRevenue: number
  bookings: number
  previousBookings: number
  billableBookings: number
  completedRides: number
  cancelledBookings: number
  collected: number
  // Different customers (by email) on this day or in this month
  customers: number
}

export type StatusStat = {
  status: BookingStatus
  bookings: number
  // Total price of these bookings
  value: number
}

export type TripTypeStat = {
  tripType: BookingTripType
  bookings: number
  revenue: number
}

export type VehicleStat = {
  vehicleName: string
  bookings: number
  revenue: number
  averageFare: number
  passengers: number
}

export type PaymentMethodStat = {
  method: PaymentMethod
  bookings: number
  revenue: number
  collected: number
}

export type RouteStat = {
  from: string
  to: string
  bookings: number
  revenue: number
}

// How long before the pickup the customer booked
export type LeadTimeBucket =
  | 'same_day'
  | 'next_day'
  | '2_3_days'
  | '4_7_days'
  | '8_14_days'
  | '15_30_days'
  | 'over_30_days'

export type LeadTimeStat = {
  bucket: LeadTimeBucket
  bookings: number
}

export type LeadTimeSummary = {
  buckets: LeadTimeStat[]
  // Half of the customers book less than this many days ahead, half book more
  medianDays: number
}

export type CustomerStat = {
  name: string
  email: string
  bookings: number
  revenue: number
  lastPickupDate: string
}

export type CustomerSummary = {
  totalCustomers: number
  // No booking before this period
  newCustomers: number
  // Booked with us before this period too
  returningCustomers: number
  // Made two or more bookings in this period
  repeatCustomers: number
  revenuePerCustomer: number
  topCustomers: CustomerStat[]
}

export type ExtraKey = 'meetAndGreet' | 'babySeats' | 'boosterSeats' | 'extraLuggage' | 'specialLuggage' | 'wheelchair' | 'pet'

export type ExtraStat = {
  extra: ExtraKey
  // How many bookings asked for this extra
  bookings: number
}

export type CouponStat = {
  code: string
  bookings: number
  discount: number
}

export type CouponSummary = {
  bookingsWithCoupon: number
  discountGiven: number
  activeCoupons: number
  topCoupons: CouponStat[]
}

// Jobs waiting for the admin right now (these don't change with the date range)
export type ActionItems = {
  quotesToAnswer: number
  awaitingPayment: number
  awaitingPaymentValue: number
  // Pickups today or tomorrow that are not confirmed yet
  unconfirmedSoon: number
  // Pickup date has passed but the booking is still "confirmed"
  ridesToClose: number
  unpaidCompletedRides: number
  unpaidCompletedBalance: number
  driverApplications: number
  supplierRegistrations: number
}

export type UpcomingDay = {
  day: string
  confirmed: number
  // Waiting for a quote reply or a payment
  awaiting: number
  // Price of pending and confirmed bookings (quotes left out)
  value: number
}

export type UpcomingBooking = {
  id: string
  bookingNumber: string
  status: BookingStatus
  customerName: string
  pickup: string
  dropoff: string
  pickupDate: string
  pickupTime: string
  vehicleName: string
  tripType: BookingTripType
  tourName: string
  total: number
  paymentStatus: PaymentStatus
}

export type UpcomingSummary = {
  days: UpcomingDay[]
  // The next pickups, soonest first (up to 8)
  bookings: UpcomingBooking[]
  next7DaysRides: number
  next7DaysValue: number
  next30DaysValue: number
}

export type NetworkSummary = {
  approvedDrivers: number
  totalDrivers: number
  approvedSuppliers: number
  totalSuppliers: number
  vehicleTypes: number
  activeCoupons: number
}

// Everything the dashboard shows
export type DashboardData = {
  range: DateRange
  // Today in the company's time zone, e.g. "2026-12-14"
  today: string
  timeZone: string
  period: DayWindow
  previousPeriod: DayWindow
  trendUnit: TrendUnit
  kpis: {
    current: DashboardKpis
    previous: DashboardKpis
  }
  trend: TrendPoint[]
  statuses: StatusStat[]
  tripTypes: TripTypeStat[]
  airportTrips: number
  vehicles: VehicleStat[]
  paymentMethods: PaymentMethodStat[]
  topRoutes: RouteStat[]
  // 7 rows (Monday to Sunday) × 24 columns (00:00 to 23:00): pickups in each slot
  demandHeatmap: number[][]
  leadTimes: LeadTimeSummary
  customers: CustomerSummary
  extras: ExtraStat[]
  coupons: CouponSummary
  actionItems: ActionItems
  upcoming: UpcomingSummary
  network: NetworkSummary
}

// ----- Made in the browser (not sent by the server) -----

// Green for good news, red for a problem, grey for a plain fact
export type InsightTone = 'positive' | 'negative' | 'neutral'

// One short finding in the insights card, e.g. "Revenue up 12.4%"
export type DashboardInsight = {
  key: string
  tone: InsightTone
  title: string
  text: string
}
