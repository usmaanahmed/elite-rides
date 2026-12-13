// Dashboard ke hisaab kitaab ke tests. Chalane ke liye: npx tsx --test src/modules/dashboard/dashboard.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { ReportBooking } from "../booking/booking.types.js";
import { calculateCouponSummary, calculateCustomerSummary, calculateExtras } from "./dashboard.customers.js";
import { calculateDemandHeatmap, calculateLeadTimes, getLeadTimeBucket, getMedian, getWeekdayIndex } from "./dashboard.demand.js";
import { calculateActionItems, calculateUpcoming } from "./dashboard.operations.js";
import { addMonthsToMonth, getDashboardPeriods, getSameDayLastYear } from "./dashboard.periods.js";
import { calculateKpis, calculateTopRoutes, calculateTrend, calculateVehicleStats, countAirportTrips } from "./dashboard.sales.js";

// Ek test booking. Sirf woh fields do jo test me alag chahiye, baqi yeh defaults hain
function makeBooking(fields: Partial<ReportBooking>): ReportBooking {
  const defaults: ReportBooking = {
    id: "1",
    bookingNumber: "ELR000001",
    status: "completed",
    customerName: "Ali Khan",
    customerEmail: "ali@example.com",
    tripType: "one_way",
    tourName: "",
    pickup: "Heathrow Airport (LHR), Hounslow TW6 2GA, UK",
    dropoff: "Canary Wharf, London E14 5AB, UK",
    pickupDate: "2026-12-10",
    pickupTime: "08:30",
    passengers: 2,
    vehicleName: "Saloon",
    extras: {
      babySeats: 0,
      boosterSeats: 0,
      meetAndGreet: false,
      extraLuggage: 0,
      specialLuggage: 0,
      wheelchair: false,
      pet: false,
    },
    flightNo: "",
    distanceMiles: 20,
    total: 100,
    couponCode: "",
    couponDiscount: 0,
    waitingCharge: 0,
    paymentMethod: "pay_card",
    paymentStatus: "paid",
    amountPaid: 100,
    createdDay: "2026-12-07",
  };
  return { ...defaults, ...fields };
}

// ================= Periods =================

test("30 din: aaj samait pichle 30 din, aur us se pehle ke 30 din", () => {
  const periods = getDashboardPeriods("30d", "2026-12-14");
  assert.equal(periods.unit, "day");
  assert.deepEqual(periods.current, { firstDay: "2026-11-15", lastDay: "2026-12-14" });
  assert.deepEqual(periods.previous, { firstDay: "2026-10-16", lastDay: "2026-11-14" });
  assert.equal(periods.buckets.length, 30);
  assert.deepEqual(periods.buckets[0], { key: "2026-11-15", previousKey: "2026-10-16" });
  assert.deepEqual(periods.buckets[29], { key: "2026-12-14", previousKey: "2026-11-14" });
});

test("12 mahine: is saal ke mahine aaj tak, pichle saal ke wahi mahine usi tareekh tak", () => {
  const periods = getDashboardPeriods("12m", "2026-12-14");
  assert.equal(periods.unit, "month");
  assert.deepEqual(periods.current, { firstDay: "2026-01-01", lastDay: "2026-12-14" });
  assert.deepEqual(periods.previous, { firstDay: "2025-01-01", lastDay: "2025-12-14" });
  assert.equal(periods.buckets.length, 12);
  assert.deepEqual(periods.buckets[0], { key: "2026-01", previousKey: "2025-01" });
  assert.deepEqual(periods.buckets[11], { key: "2026-12", previousKey: "2025-12" });
});

test("mahine aur saal ki tareekhen sahi badalti hain", () => {
  assert.equal(addMonthsToMonth("2026-01", -1), "2025-12");
  assert.equal(addMonthsToMonth("2026-11", 2), "2027-01");
  assert.equal(getSameDayLastYear("2028-02-29"), "2027-02-28");
  assert.equal(getSameDayLastYear("2026-03-31"), "2025-03-31");
});

// ================= KPIs aur trend =================

test("KPIs: quotation aur cancelled booking revenue me nahi ginti", () => {
  const bookings = [
    makeBooking({ status: "completed", total: 100, amountPaid: 100 }),
    makeBooking({ status: "confirmed", total: 60, amountPaid: 0, customerEmail: "sara@example.com" }),
    makeBooking({ status: "cancelled", total: 80 }),
    makeBooking({ status: "quote_requested", total: 500 }),
  ];
  const kpis = calculateKpis(bookings);

  assert.equal(kpis.revenue, 160);
  assert.equal(kpis.bookings, 3);
  assert.equal(kpis.quoteRequests, 1);
  assert.equal(kpis.averageFare, 80);
  assert.equal(kpis.completedRides, 1);
  assert.equal(kpis.completionRate, 0.5);
  assert.equal(kpis.cancellationRate, 1 / 3);
  assert.equal(kpis.collected, 100);
  assert.equal(kpis.outstanding, 60);
  assert.equal(kpis.customers, 2);
});

test("KPIs: £ per mile sirf one-way rides se (return ka distance ek taraf ka hota hai)", () => {
  const bookings = [
    makeBooking({ tripType: "one_way", distanceMiles: 20, total: 60 }),
    makeBooking({ tripType: "one_way", distanceMiles: 10, total: 30 }),
    makeBooking({ tripType: "return", distanceMiles: 20, total: 200 }),
  ];
  const kpis = calculateKpis(bookings);
  assert.equal(kpis.revenuePerMile, 3);
  assert.equal(kpis.averageTripMiles, 15);
});

test("KPIs: khaali list par sab 0 (koi NaN nahi)", () => {
  const kpis = calculateKpis([]);
  assert.equal(kpis.revenue, 0);
  assert.equal(kpis.averageFare, 0);
  assert.equal(kpis.cancellationRate, 0);
  assert.equal(kpis.collectionRate, 0);
  assert.equal(kpis.revenuePerMile, 0);
});

test("trend: har booking apne din me, pichle period ki booking barabar wale din me", () => {
  const periods = getDashboardPeriods("7d", "2026-12-14");
  const current = [
    makeBooking({ pickupDate: "2026-12-14", total: 50 }),
    makeBooking({ pickupDate: "2026-12-14", status: "cancelled", total: 40 }),
    makeBooking({ pickupDate: "2026-12-08", total: 30 }),
    makeBooking({ pickupDate: "2026-12-08", total: 20, customerEmail: "sara@example.com" }),
    makeBooking({ pickupDate: "2026-12-08", total: 10 }),
    makeBooking({ pickupDate: "2026-12-08", status: "quote_requested", total: 999 }),
  ];
  const previous = [makeBooking({ pickupDate: "2026-12-07", total: 70 })];
  const trend = calculateTrend(periods, current, previous);

  assert.equal(trend.length, 7);
  // Pehla point 8 Dec hai, aakhri 14 Dec
  assert.equal(trend[0].key, "2026-12-08");
  assert.equal(trend[0].revenue, 60);
  assert.equal(trend[0].bookings, 3);
  // Ali ki do bookings aur Sara ki ek: 2 alag customers
  assert.equal(trend[0].customers, 2);
  assert.equal(trend[6].revenue, 50);
  assert.equal(trend[6].bookings, 2);
  assert.equal(trend[6].cancelledBookings, 1);
  // Cancelled booking ka customer nahi gina jata
  assert.equal(trend[6].customers, 1);
  // 7 Dec, 14 Dec ka "pichla" din hai
  assert.equal(trend[6].previousKey, "2026-12-07");
  assert.equal(trend[6].previousRevenue, 70);
});

test("trend: 12 mahine wale chart me booking apne mahine me jaati hai", () => {
  const periods = getDashboardPeriods("12m", "2026-12-14");
  const trend = calculateTrend(periods, [makeBooking({ pickupDate: "2026-03-20", total: 45 })], []);
  assert.equal(trend[2].key, "2026-03");
  assert.equal(trend[2].revenue, 45);
});

// ================= Breakdowns =================

test("vehicles: kamai ke hisaab se, average fare ke saath", () => {
  const stats = calculateVehicleStats([
    makeBooking({ vehicleName: "Saloon", total: 50 }),
    makeBooking({ vehicleName: "Saloon", total: 70 }),
    makeBooking({ vehicleName: "Executive", total: 200 }),
    makeBooking({ vehicleName: "MPV", status: "cancelled", total: 90 }),
  ]);
  assert.equal(stats.length, 2);
  assert.equal(stats[0].vehicleName, "Executive");
  assert.equal(stats[1].averageFare, 60);
});

test("top routes: address ke pehle hisse se group, zyada rides pehle", () => {
  const routes = calculateTopRoutes([
    makeBooking({ pickup: "Gatwick Airport, Horley RH6, UK", dropoff: "The Shard, London SE1, UK" }),
    makeBooking({}),
    makeBooking({}),
    makeBooking({ tripType: "hourly", dropoff: "" }),
  ]);
  assert.equal(routes.length, 2);
  assert.equal(routes[0].from, "Heathrow Airport (LHR)");
  assert.equal(routes[0].to, "Canary Wharf");
  assert.equal(routes[0].bookings, 2);
});

test("airport trips: address me airport ya flight number", () => {
  const count = countAirportTrips([
    makeBooking({}),
    makeBooking({ pickup: "10 Downing St, London", dropoff: "The Shard, London", flightNo: "BA117" }),
    makeBooking({ pickup: "10 Downing St, London", dropoff: "The Shard, London" }),
  ]);
  assert.equal(count, 2);
});

// ================= Demand =================

test("weekday: Monday 0 se Sunday 6", () => {
  assert.equal(getWeekdayIndex("2026-12-14"), 0);
  assert.equal(getWeekdayIndex("2026-12-20"), 6);
});

test("heatmap: Monday 08:30 wali pickup Monday ke 08:00 wale khane me", () => {
  const grid = calculateDemandHeatmap([makeBooking({ pickupDate: "2026-12-14", pickupTime: "08:30" })]);
  assert.equal(grid.length, 7);
  assert.equal(grid[0].length, 24);
  assert.equal(grid[0][8], 1);
});

test("lead time: din se sahi khana aur median", () => {
  assert.equal(getLeadTimeBucket(0), "same_day");
  assert.equal(getLeadTimeBucket(1), "next_day");
  assert.equal(getLeadTimeBucket(3), "2_3_days");
  assert.equal(getLeadTimeBucket(7), "4_7_days");
  assert.equal(getLeadTimeBucket(14), "8_14_days");
  assert.equal(getLeadTimeBucket(30), "15_30_days");
  assert.equal(getLeadTimeBucket(31), "over_30_days");
  assert.equal(getMedian([5, 1, 3]), 3);

  const summary = calculateLeadTimes([
    makeBooking({ createdDay: "2026-12-10", pickupDate: "2026-12-10" }),
    // Pickup ke baad darj hui booking same day ginti hai
    makeBooking({ createdDay: "2026-12-12", pickupDate: "2026-12-10" }),
    makeBooking({ createdDay: "2026-12-01", pickupDate: "2026-12-10" }),
  ]);
  const sameDay = summary.buckets.find((item) => item.bucket === "same_day");
  assert.equal(sameDay?.bookings, 2);
  assert.equal(summary.medianDays, 0);
});

// ================= Customers, extras, coupons =================

test("customers: naye, wapas aane wale aur repeat customers", () => {
  const summary = calculateCustomerSummary(
    [
      makeBooking({ customerEmail: "ali@example.com", total: 100 }),
      makeBooking({ customerEmail: "ali@example.com", total: 50, pickupDate: "2026-12-12" }),
      makeBooking({ customerEmail: "sara@example.com", customerName: "Sara", total: 40 }),
    ],
    ["sara@example.com"]
  );
  assert.equal(summary.totalCustomers, 2);
  assert.equal(summary.returningCustomers, 1);
  assert.equal(summary.newCustomers, 1);
  assert.equal(summary.repeatCustomers, 1);
  assert.equal(summary.revenuePerCustomer, 95);
  assert.equal(summary.topCustomers[0].email, "ali@example.com");
  assert.equal(summary.topCustomers[0].lastPickupDate, "2026-12-12");
});

test("extras aur coupons ginti", () => {
  const bookings = [
    makeBooking({ extras: { ...makeBooking({}).extras, meetAndGreet: true, babySeats: 1 } }),
    makeBooking({ couponCode: "SAVE10", couponDiscount: 10 }),
    makeBooking({ couponCode: "SAVE10", couponDiscount: 5 }),
  ];
  const extras = calculateExtras(bookings);
  const meetAndGreet = extras.find((item) => item.extra === "meetAndGreet");
  assert.equal(meetAndGreet?.bookings, 1);

  const coupons = calculateCouponSummary(bookings, 4);
  assert.equal(coupons.bookingsWithCoupon, 2);
  assert.equal(coupons.discountGiven, 15);
  assert.equal(coupons.activeCoupons, 4);
  assert.equal(coupons.topCoupons[0].code, "SAVE10");
});

// ================= Operations =================

test("action items: quotations, payment ka intezar, jaldi wale unconfirmed pickups", () => {
  const items = calculateActionItems({
    openBookings: [
      makeBooking({ status: "quote_requested", pickupDate: "2026-12-14" }),
      makeBooking({ status: "pending", pickupDate: "2026-12-20", total: 80 }),
      makeBooking({ status: "confirmed", pickupDate: "2026-12-15" }),
    ],
    unpaidCompletedBookings: [makeBooking({ status: "completed", total: 100, amountPaid: 40 })],
    ridesToClose: 3,
    drivers: [{ status: "pending" }, { status: "approved" }],
    suppliers: [{ status: "pending" }],
    today: "2026-12-14",
  });
  assert.equal(items.quotesToAnswer, 1);
  assert.equal(items.awaitingPayment, 1);
  assert.equal(items.awaitingPaymentValue, 80);
  assert.equal(items.unconfirmedSoon, 1);
  assert.equal(items.ridesToClose, 3);
  assert.equal(items.unpaidCompletedRides, 1);
  assert.equal(items.unpaidCompletedBalance, 60);
  assert.equal(items.driverApplications, 1);
  assert.equal(items.supplierRegistrations, 1);
});

test("upcoming: agle 7 din, quotation booked kamai me nahi", () => {
  const upcoming = calculateUpcoming(
    [
      makeBooking({ status: "confirmed", pickupDate: "2026-12-14", total: 50 }),
      makeBooking({ status: "quote_requested", pickupDate: "2026-12-15", total: 70 }),
      makeBooking({ status: "pending", pickupDate: "2026-12-30", total: 90 }),
    ],
    "2026-12-14"
  );
  assert.equal(upcoming.days.length, 7);
  assert.equal(upcoming.days[0].confirmed, 1);
  assert.equal(upcoming.days[1].awaiting, 1);
  assert.equal(upcoming.next7DaysRides, 2);
  assert.equal(upcoming.next7DaysValue, 50);
  assert.equal(upcoming.next30DaysValue, 140);
  assert.equal(upcoming.bookings.length, 2);
});
