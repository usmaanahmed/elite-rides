// Customers, extras aur coupons ka hisaab: kaun wapas aata hai, kaun sab se zyada kharch karta hai,
// kaunse extras mangay jaate hain aur coupons se kitni bookings aayin
import { roundMoney } from "../../utils/roundMoney.js";
import { ReportBooking } from "../booking/booking.types.js";
import { getCustomerKey, isBillableBooking, safeDivide } from "./dashboard.rules.js";
import { CouponStat, CouponSummary, CustomerStat, CustomerSummary, ExtraKey, ExtraStat } from "./dashboard.types.js";

const TOP_CUSTOMERS_LIMIT = 8;
const TOP_COUPONS_LIMIT = 3;

const EXTRA_KEYS: ExtraKey[] = [
  "meetAndGreet",
  "babySeats",
  "boosterSeats",
  "extraLuggage",
  "specialLuggage",
  "wheelchair",
  "pet",
];

// ================= Customers =================

// Period ke paying customers ke alag alag emails (returning customers dhoondne ke liye)
export function getBillableCustomerEmails(bookings: ReportBooking[]): string[] {
  const emails = new Set<string>();
  for (const booking of bookings) {
    if (isBillableBooking(booking) && booking.customerEmail !== "") {
      emails.add(booking.customerEmail);
    }
  }
  return Array.from(emails);
}

// returningEmails = jin customers ki is period se pehle bhi booking thi
export function calculateCustomerSummary(bookings: ReportBooking[], returningEmails: string[]): CustomerSummary {
  const statsByCustomer = new Map<string, CustomerStat>();
  let revenue = 0;

  for (const booking of bookings) {
    if (!isBillableBooking(booking)) {
      continue;
    }
    revenue = revenue + booking.total;

    const customerKey = getCustomerKey(booking);
    let stat = statsByCustomer.get(customerKey);
    if (!stat) {
      stat = {
        name: booking.customerName,
        email: booking.customerEmail,
        bookings: 0,
        revenue: 0,
        lastPickupDate: booking.pickupDate,
      };
      statsByCustomer.set(customerKey, stat);
    }
    stat.bookings = stat.bookings + 1;
    stat.revenue = stat.revenue + booking.total;
    // "YYYY-MM-DD" text ko seedha compare kar sakte hain
    if (booking.pickupDate > stat.lastPickupDate) {
      stat.lastPickupDate = booking.pickupDate;
    }
  }

  const returningEmailSet = new Set(returningEmails);
  let returningCustomers = 0;
  let repeatCustomers = 0;

  const customers = Array.from(statsByCustomer.values());
  for (const customer of customers) {
    if (returningEmailSet.has(customer.email)) {
      returningCustomers = returningCustomers + 1;
    }
    if (customer.bookings >= 2) {
      repeatCustomers = repeatCustomers + 1;
    }
    customer.revenue = roundMoney(customer.revenue);
  }

  // Sab se zyada kharch karne wale pehle
  customers.sort((first, second) => second.revenue - first.revenue);

  return {
    totalCustomers: customers.length,
    newCustomers: customers.length - returningCustomers,
    returningCustomers: returningCustomers,
    repeatCustomers: repeatCustomers,
    revenuePerCustomer: roundMoney(safeDivide(revenue, customers.length)),
    topCustomers: customers.slice(0, TOP_CUSTOMERS_LIMIT),
  };
}

// ================= Extras =================

// Booking me yeh extra liya gaya ya nahi
function hasExtra(booking: ReportBooking, extra: ExtraKey): boolean {
  if (extra === "meetAndGreet") {
    return booking.extras.meetAndGreet;
  }
  if (extra === "wheelchair") {
    return booking.extras.wheelchair;
  }
  if (extra === "pet") {
    return booking.extras.pet;
  }
  if (extra === "babySeats") {
    return booking.extras.babySeats > 0;
  }
  if (extra === "boosterSeats") {
    return booking.extras.boosterSeats > 0;
  }
  if (extra === "extraLuggage") {
    return booking.extras.extraLuggage > 0;
  }
  return booking.extras.specialLuggage > 0;
}

// Har extra kitni bookings me liya gaya. Sab se zyada wala pehle
export function calculateExtras(bookings: ReportBooking[]): ExtraStat[] {
  const stats: ExtraStat[] = [];
  for (const extra of EXTRA_KEYS) {
    stats.push({ extra: extra, bookings: 0 });
  }

  for (const booking of bookings) {
    if (!isBillableBooking(booking)) {
      continue;
    }
    for (const stat of stats) {
      if (hasExtra(booking, stat.extra)) {
        stat.bookings = stat.bookings + 1;
      }
    }
  }

  stats.sort((first, second) => second.bookings - first.bookings);
  return stats;
}

// ================= Coupons =================

// Coupon wali bookings, diya gaya discount aur sab se zyada use hone wale coupons
export function calculateCouponSummary(bookings: ReportBooking[], activeCoupons: number): CouponSummary {
  const statsByCode = new Map<string, CouponStat>();
  let bookingsWithCoupon = 0;
  let discountGiven = 0;

  for (const booking of bookings) {
    if (!isBillableBooking(booking) || booking.couponCode === "") {
      continue;
    }
    bookingsWithCoupon = bookingsWithCoupon + 1;
    discountGiven = discountGiven + booking.couponDiscount;

    let stat = statsByCode.get(booking.couponCode);
    if (!stat) {
      stat = { code: booking.couponCode, bookings: 0, discount: 0 };
      statsByCode.set(booking.couponCode, stat);
    }
    stat.bookings = stat.bookings + 1;
    stat.discount = stat.discount + booking.couponDiscount;
  }

  const coupons = Array.from(statsByCode.values());
  coupons.sort((first, second) => second.bookings - first.bookings);

  const topCoupons = coupons.slice(0, TOP_COUPONS_LIMIT);
  for (const coupon of topCoupons) {
    coupon.discount = roundMoney(coupon.discount);
  }

  return {
    bookingsWithCoupon: bookingsWithCoupon,
    discountGiven: roundMoney(discountGiven),
    activeCoupons: activeCoupons,
    topCoupons: topCoupons,
  };
}
