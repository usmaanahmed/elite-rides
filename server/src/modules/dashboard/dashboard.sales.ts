// Bikri (sales) ka hisaab: bare numbers, trend chart, status, trip type, vehicles, payment methods aur top routes.
// Yahan sirf hisaab hai (database ya req/res nahi), is liye inhein test karna aasaan hai
import { roundMoney } from "../../utils/roundMoney.js";
import { BookingStatus, BookingTripType, PaymentMethod, ReportBooking } from "../booking/booking.types.js";
import { getBucketKey } from "./dashboard.periods.js";
import { getCustomerKey, getShortAddress, isAirportTrip, isBillableBooking, safeDivide } from "./dashboard.rules.js";
import {
  DashboardKpis,
  DashboardPeriods,
  DashboardTrendPoint,
  PaymentMethodStat,
  RouteStat,
  StatusStat,
  TripTypeStat,
  VehicleStat,
} from "./dashboard.types.js";

// Statuses hamesha isi tarteeb me: booking ka safar quotation se completed tak, phir cancelled
const STATUS_ORDER: BookingStatus[] = ["quote_requested", "pending", "confirmed", "completed", "cancelled"];
const TRIP_TYPE_ORDER: BookingTripType[] = ["one_way", "return", "hourly", "tour"];
const PAYMENT_METHOD_ORDER: PaymentMethod[] = ["pay_card", "pay_cash"];

// Kitne top routes dikhane hain
const TOP_ROUTES_LIMIT = 6;

// ================= Bare numbers (KPIs) =================

// Ek period ki bookings se saare bare numbers
export function calculateKpis(bookings: ReportBooking[]): DashboardKpis {
  let realBookings = 0;
  let billableBookings = 0;
  let completedRides = 0;
  let cancelledBookings = 0;
  let quoteRequests = 0;
  let revenue = 0;
  let collected = 0;
  let passengers = 0;
  let discountGiven = 0;
  let waitingCharges = 0;
  let oneWayTrips = 0;
  let oneWayMiles = 0;
  let oneWayRevenue = 0;
  const customerKeys = new Set<string>();

  for (const booking of bookings) {
    if (booking.status === "quote_requested") {
      quoteRequests = quoteRequests + 1;
      continue;
    }
    realBookings = realBookings + 1;

    if (booking.status === "cancelled") {
      cancelledBookings = cancelledBookings + 1;
      continue;
    }

    // Yahan tak sirf pending, confirmed aur completed bookings pohanchti hain
    billableBookings = billableBookings + 1;
    revenue = revenue + booking.total;
    collected = collected + booking.amountPaid;
    passengers = passengers + booking.passengers;
    discountGiven = discountGiven + booking.couponDiscount;
    waitingCharges = waitingCharges + booking.waitingCharge;
    customerKeys.add(getCustomerKey(booking));

    if (booking.status === "completed") {
      completedRides = completedRides + 1;
    }

    // Return trip ki price do safar ki hoti hai lekin distance ek taraf ka, is liye £/mile sirf one-way se
    if (booking.tripType === "one_way" && booking.distanceMiles > 0) {
      oneWayTrips = oneWayTrips + 1;
      oneWayMiles = oneWayMiles + booking.distanceMiles;
      oneWayRevenue = oneWayRevenue + booking.total;
    }
  }

  return {
    revenue: roundMoney(revenue),
    bookings: realBookings,
    averageFare: roundMoney(safeDivide(revenue, billableBookings)),
    completedRides: completedRides,
    completionRate: safeDivide(completedRides, billableBookings),
    cancelledBookings: cancelledBookings,
    cancellationRate: safeDivide(cancelledBookings, realBookings),
    quoteRequests: quoteRequests,
    collected: roundMoney(collected),
    outstanding: roundMoney(revenue - collected),
    collectionRate: safeDivide(collected, revenue),
    customers: customerKeys.size,
    passengers: passengers,
    discountGiven: roundMoney(discountGiven),
    waitingCharges: roundMoney(waitingCharges),
    // 1 decimal tak, e.g. 18.4 miles
    averageTripMiles: Math.round(safeDivide(oneWayMiles, oneWayTrips) * 10) / 10,
    revenuePerMile: roundMoney(safeDivide(oneWayRevenue, oneWayMiles)),
  };
}

// ================= Trend chart =================

function createEmptyTrendPoint(key: string, previousKey: string): DashboardTrendPoint {
  return {
    key: key,
    previousKey: previousKey,
    revenue: 0,
    previousRevenue: 0,
    bookings: 0,
    previousBookings: 0,
    billableBookings: 0,
    completedRides: 0,
    cancelledBookings: 0,
    collected: 0,
    customers: 0,
  };
}

// Har din/mahine ke numbers, saath me pichle period ke barabar wale din/mahine ke
export function calculateTrend(
  periods: DashboardPeriods,
  currentBookings: ReportBooking[],
  previousBookings: ReportBooking[]
): DashboardTrendPoint[] {
  const points: DashboardTrendPoint[] = [];
  // Din/mahine se point ka number dhoondne ke liye, e.g. "2026-12-14" -> 29
  const pointIndexByKey = new Map<string, number>();
  const pointIndexByPreviousKey = new Map<string, number>();
  // Har point ke customers ke emails, taake ek customer ek point me ek hi baar gina jaye
  const customerKeysByPoint: Set<string>[] = [];

  for (let index = 0; index < periods.buckets.length; index++) {
    const bucket = periods.buckets[index];
    points.push(createEmptyTrendPoint(bucket.key, bucket.previousKey));
    pointIndexByKey.set(bucket.key, index);
    pointIndexByPreviousKey.set(bucket.previousKey, index);
    customerKeysByPoint.push(new Set<string>());
  }

  for (const booking of currentBookings) {
    const index = pointIndexByKey.get(getBucketKey(periods.unit, booking.pickupDate));
    if (index === undefined || booking.status === "quote_requested") {
      continue;
    }

    const point = points[index];
    point.bookings = point.bookings + 1;

    if (booking.status === "cancelled") {
      point.cancelledBookings = point.cancelledBookings + 1;
      continue;
    }

    point.billableBookings = point.billableBookings + 1;
    point.revenue = point.revenue + booking.total;
    point.collected = point.collected + booking.amountPaid;
    customerKeysByPoint[index].add(getCustomerKey(booking));
    if (booking.status === "completed") {
      point.completedRides = point.completedRides + 1;
    }
  }

  for (const booking of previousBookings) {
    const index = pointIndexByPreviousKey.get(getBucketKey(periods.unit, booking.pickupDate));
    if (index === undefined || booking.status === "quote_requested") {
      continue;
    }

    const point = points[index];
    point.previousBookings = point.previousBookings + 1;
    if (isBillableBooking(booking)) {
      point.previousRevenue = point.previousRevenue + booking.total;
    }
  }

  // Paisa 2 decimals par, aur har point ke customers ki ginti
  for (let index = 0; index < points.length; index++) {
    const point = points[index];
    point.revenue = roundMoney(point.revenue);
    point.previousRevenue = roundMoney(point.previousRevenue);
    point.collected = roundMoney(point.collected);
    point.customers = customerKeysByPoint[index].size;
  }
  return points;
}

// ================= Breakdowns =================

// Har status ki kitni bookings aur unki kul price
export function calculateStatusBreakdown(bookings: ReportBooking[]): StatusStat[] {
  const stats: StatusStat[] = [];
  for (const status of STATUS_ORDER) {
    stats.push({ status: status, bookings: 0, value: 0 });
  }

  for (const booking of bookings) {
    const stat = stats.find((item) => item.status === booking.status);
    if (stat) {
      stat.bookings = stat.bookings + 1;
      stat.value = stat.value + booking.total;
    }
  }

  for (const stat of stats) {
    stat.value = roundMoney(stat.value);
  }
  return stats;
}

// One way, return, hourly aur tour: kitni rides aur kitni kamai. Sab se zyada rides wala pehle
export function calculateTripTypes(bookings: ReportBooking[]): TripTypeStat[] {
  const stats: TripTypeStat[] = [];
  for (const tripType of TRIP_TYPE_ORDER) {
    stats.push({ tripType: tripType, bookings: 0, revenue: 0 });
  }

  for (const booking of bookings) {
    if (!isBillableBooking(booking)) {
      continue;
    }
    const stat = stats.find((item) => item.tripType === booking.tripType);
    if (stat) {
      stat.bookings = stat.bookings + 1;
      stat.revenue = stat.revenue + booking.total;
    }
  }

  for (const stat of stats) {
    stat.revenue = roundMoney(stat.revenue);
  }
  stats.sort((first, second) => second.bookings - first.bookings);
  return stats;
}

// Kitni rides airport transfers thin
export function countAirportTrips(bookings: ReportBooking[]): number {
  let count = 0;
  for (const booking of bookings) {
    if (isBillableBooking(booking) && isAirportTrip(booking)) {
      count = count + 1;
    }
  }
  return count;
}

// Har vehicle ki rides, kamai aur average fare. Sab se zyada kamai wali pehle
export function calculateVehicleStats(bookings: ReportBooking[]): VehicleStat[] {
  const statsByName = new Map<string, VehicleStat>();

  for (const booking of bookings) {
    if (!isBillableBooking(booking)) {
      continue;
    }

    let stat = statsByName.get(booking.vehicleName);
    if (!stat) {
      stat = { vehicleName: booking.vehicleName, bookings: 0, revenue: 0, averageFare: 0, passengers: 0 };
      statsByName.set(booking.vehicleName, stat);
    }
    stat.bookings = stat.bookings + 1;
    stat.revenue = stat.revenue + booking.total;
    stat.passengers = stat.passengers + booking.passengers;
  }

  const stats = Array.from(statsByName.values());
  for (const stat of stats) {
    stat.averageFare = roundMoney(safeDivide(stat.revenue, stat.bookings));
    stat.revenue = roundMoney(stat.revenue);
  }
  stats.sort((first, second) => second.revenue - first.revenue);
  return stats;
}

// Card aur "pay in car" ki rides, kamai aur aaya hua paisa
export function calculatePaymentMethods(bookings: ReportBooking[]): PaymentMethodStat[] {
  const stats: PaymentMethodStat[] = [];
  for (const method of PAYMENT_METHOD_ORDER) {
    stats.push({ method: method, bookings: 0, revenue: 0, collected: 0 });
  }

  for (const booking of bookings) {
    if (!isBillableBooking(booking)) {
      continue;
    }
    const stat = stats.find((item) => item.method === booking.paymentMethod);
    if (stat) {
      stat.bookings = stat.bookings + 1;
      stat.revenue = stat.revenue + booking.total;
      stat.collected = stat.collected + booking.amountPaid;
    }
  }

  for (const stat of stats) {
    stat.revenue = roundMoney(stat.revenue);
    stat.collected = roundMoney(stat.collected);
  }
  return stats;
}

// Sab se zyada book hone wale safar (pickup -> drop-off), address ke pehle hisse se
export function calculateTopRoutes(bookings: ReportBooking[]): RouteStat[] {
  const statsByRoute = new Map<string, RouteStat>();

  for (const booking of bookings) {
    // Hourly hire aur tours me aksar drop-off nahi hota, woh route me nahi ginte
    if (!isBillableBooking(booking) || booking.dropoff === "") {
      continue;
    }

    const from = getShortAddress(booking.pickup);
    const to = getShortAddress(booking.dropoff);
    const routeKey = from + " -> " + to;

    let stat = statsByRoute.get(routeKey);
    if (!stat) {
      stat = { from: from, to: to, bookings: 0, revenue: 0 };
      statsByRoute.set(routeKey, stat);
    }
    stat.bookings = stat.bookings + 1;
    stat.revenue = stat.revenue + booking.total;
  }

  const stats = Array.from(statsByRoute.values());
  // Zyada rides pehle. Barabar hon to zyada kamai wala pehle
  stats.sort((first, second) => {
    if (second.bookings !== first.bookings) {
      return second.bookings - first.bookings;
    }
    return second.revenue - first.revenue;
  });

  const topRoutes = stats.slice(0, TOP_ROUTES_LIMIT);
  for (const route of topRoutes) {
    route.revenue = roundMoney(route.revenue);
  }
  return topRoutes;
}
