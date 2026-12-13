// Dashboard ki business logic: doosre modules ki services se data lo, hisaab lagao, aur ek jawab banao
import { env } from "../../config/env.js";
import { getDateParts } from "../../utils/getDateParts.js";
import {
  countPastConfirmedBookings,
  getBookingsByPickupDates,
  getOpenBookingsFrom,
  getReturningCustomerEmails,
  getUnpaidCompletedBookings,
} from "../booking/booking.report.service.js";
import { getCouponStats } from "../coupon/coupon.service.js";
import { getAllDrivers } from "../driver/driver.service.js";
import { getAllSuppliers } from "../supplier/supplier.service.js";
import { getAllVehicles } from "../vehicle/vehicle.service.js";
import { calculateCouponSummary, calculateCustomerSummary, calculateExtras, getBillableCustomerEmails } from "./dashboard.customers.js";
import { calculateDemandHeatmap, calculateLeadTimes } from "./dashboard.demand.js";
import { calculateActionItems, calculateNetwork, calculateUpcoming } from "./dashboard.operations.js";
import { getDashboardPeriods } from "./dashboard.periods.js";
import {
  calculateKpis,
  calculatePaymentMethods,
  calculateStatusBreakdown,
  calculateTopRoutes,
  calculateTrend,
  calculateTripTypes,
  calculateVehicleStats,
  countAirportTrips,
} from "./dashboard.sales.js";
import { DashboardRange, DashboardResponse } from "./dashboard.types.js";

// Poore dashboard ka data, ek range ke liye (e.g. pichle 30 din, pichle 30 din se muqabla)
export async function getDashboard(range: DashboardRange): Promise<DashboardResponse> {
  // Company ke time zone (e.g. London) me aaj ka din
  const today = getDateParts(new Date()).day;
  const periods = getDashboardPeriods(range, today);

  // Saari queries ek saath chalti hain (ek ke baad ek nahi), is liye jawab jaldi aata hai
  const [
    currentBookings,
    previousBookings,
    openBookings,
    unpaidCompletedBookings,
    ridesToClose,
    drivers,
    suppliers,
    vehicles,
    couponStats,
  ] = await Promise.all([
    getBookingsByPickupDates(periods.current.firstDay, periods.current.lastDay),
    getBookingsByPickupDates(periods.previous.firstDay, periods.previous.lastDay),
    getOpenBookingsFrom(today),
    getUnpaidCompletedBookings(),
    countPastConfirmedBookings(today),
    getAllDrivers(),
    getAllSuppliers(),
    getAllVehicles(),
    getCouponStats(),
  ]);

  // Returning customer = jis ki is period se pehle bhi booking thi
  const customerEmails = getBillableCustomerEmails(currentBookings);
  const returningEmails = await getReturningCustomerEmails(customerEmails, periods.current.firstDay);

  return {
    range: range,
    today: today,
    timeZone: env.timeZone,
    period: periods.current,
    previousPeriod: periods.previous,
    trendUnit: periods.unit,
    kpis: {
      current: calculateKpis(currentBookings),
      previous: calculateKpis(previousBookings),
    },
    trend: calculateTrend(periods, currentBookings, previousBookings),
    statuses: calculateStatusBreakdown(currentBookings),
    tripTypes: calculateTripTypes(currentBookings),
    airportTrips: countAirportTrips(currentBookings),
    vehicles: calculateVehicleStats(currentBookings),
    paymentMethods: calculatePaymentMethods(currentBookings),
    topRoutes: calculateTopRoutes(currentBookings),
    demandHeatmap: calculateDemandHeatmap(currentBookings),
    leadTimes: calculateLeadTimes(currentBookings),
    customers: calculateCustomerSummary(currentBookings, returningEmails),
    extras: calculateExtras(currentBookings),
    coupons: calculateCouponSummary(currentBookings, couponStats.activeCoupons),
    actionItems: calculateActionItems({
      openBookings: openBookings,
      unpaidCompletedBookings: unpaidCompletedBookings,
      ridesToClose: ridesToClose,
      drivers: drivers,
      suppliers: suppliers,
      today: today,
    }),
    upcoming: calculateUpcoming(openBookings, today),
    network: calculateNetwork(drivers, suppliers, vehicles.length, couponStats.activeCoupons),
  };
}
