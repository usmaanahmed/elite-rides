// "Abhi" ka haal: kaunse kaam admin ka intezar kar rahe hain, agle 7 din ki rides,
// aur drivers / suppliers ka network. Yeh numbers dashboard ki range se nahi badalte
import { addDaysToDay } from "../../utils/addDaysToDay.js";
import { roundMoney } from "../../utils/roundMoney.js";
import { ReportBooking } from "../booking/booking.types.js";
import { ActionItems, NetworkSummary, UpcomingBooking, UpcomingDay, UpcomingSummary } from "./dashboard.types.js";

// Agle kitne din ki rides chart me dikhani hain
const UPCOMING_DAYS = 7;
// Upcoming table me zyada se zyada kitni rides
const UPCOMING_LIST_LIMIT = 8;
// "Agle 30 din ki booked kamai" kitne din ki hai
const FORWARD_VALUE_DAYS = 30;

// Driver ya supplier jaisi koi bhi cheez jis ka status ho
interface ItemWithStatus {
  status: string;
}

// Action items ke liye zaroori data (sab service laati hai)
export interface ActionItemsInput {
  // Khuli bookings (quotation, pending, confirmed) jin ka pickup aaj ya baad me hai
  openBookings: ReportBooking[];
  unpaidCompletedBookings: ReportBooking[];
  ridesToClose: number;
  drivers: ItemWithStatus[];
  suppliers: ItemWithStatus[];
  today: string;
}

// List me se kitni cheezon ka yeh status hai
function countByStatus(items: ItemWithStatus[], status: string): number {
  let count = 0;
  for (const item of items) {
    if (item.status === status) {
      count = count + 1;
    }
  }
  return count;
}

// Woh kaam jo admin ka intezar kar rahe hain
export function calculateActionItems(input: ActionItemsInput): ActionItems {
  const tomorrow = addDaysToDay(input.today, 1);

  let quotesToAnswer = 0;
  let awaitingPayment = 0;
  let awaitingPaymentValue = 0;
  let unconfirmedSoon = 0;

  for (const booking of input.openBookings) {
    if (booking.status === "quote_requested") {
      quotesToAnswer = quotesToAnswer + 1;
    }
    if (booking.status === "pending") {
      awaitingPayment = awaitingPayment + 1;
      awaitingPaymentValue = awaitingPaymentValue + booking.total;
    }
    // Aaj ya kal ka pickup jo abhi tak confirmed nahi (fori dhyan chahiye)
    if (booking.status !== "confirmed" && booking.pickupDate <= tomorrow) {
      unconfirmedSoon = unconfirmedSoon + 1;
    }
  }

  let unpaidCompletedBalance = 0;
  for (const booking of input.unpaidCompletedBookings) {
    unpaidCompletedBalance = unpaidCompletedBalance + (booking.total - booking.amountPaid);
  }

  return {
    quotesToAnswer: quotesToAnswer,
    awaitingPayment: awaitingPayment,
    awaitingPaymentValue: roundMoney(awaitingPaymentValue),
    unconfirmedSoon: unconfirmedSoon,
    ridesToClose: input.ridesToClose,
    unpaidCompletedRides: input.unpaidCompletedBookings.length,
    unpaidCompletedBalance: roundMoney(unpaidCompletedBalance),
    driverApplications: countByStatus(input.drivers, "pending"),
    supplierRegistrations: countByStatus(input.suppliers, "pending"),
  };
}

// Report booking ko upcoming table ki row banata hai
function toUpcomingBooking(booking: ReportBooking): UpcomingBooking {
  return {
    id: booking.id,
    bookingNumber: booking.bookingNumber,
    status: booking.status,
    customerName: booking.customerName,
    pickup: booking.pickup,
    dropoff: booking.dropoff,
    pickupDate: booking.pickupDate,
    pickupTime: booking.pickupTime,
    vehicleName: booking.vehicleName,
    tripType: booking.tripType,
    tourName: booking.tourName,
    total: booking.total,
    paymentStatus: booking.paymentStatus,
  };
}

// Agle 7 din: har din ki confirmed aur intezar wali rides, agli rides ki list, aur booked kamai.
// openBookings pehle hi pickup ke din aur time ke hisaab se sorted aati hain
export function calculateUpcoming(openBookings: ReportBooking[], today: string): UpcomingSummary {
  const days: UpcomingDay[] = [];
  for (let index = 0; index < UPCOMING_DAYS; index++) {
    days.push({ day: addDaysToDay(today, index), confirmed: 0, awaiting: 0, value: 0 });
  }
  const lastUpcomingDay = days[days.length - 1].day;
  const lastForwardDay = addDaysToDay(today, FORWARD_VALUE_DAYS - 1);

  let next30DaysValue = 0;
  const upcomingBookings: UpcomingBooking[] = [];

  for (const booking of openBookings) {
    // Quotation ki price abhi pakki nahi, is liye booked kamai me sirf pending aur confirmed
    const isBooked = booking.status !== "quote_requested";
    if (isBooked && booking.pickupDate <= lastForwardDay) {
      next30DaysValue = next30DaysValue + booking.total;
    }

    const day = days.find((item) => item.day === booking.pickupDate);
    if (!day) {
      continue;
    }

    if (booking.status === "confirmed") {
      day.confirmed = day.confirmed + 1;
    } else {
      day.awaiting = day.awaiting + 1;
    }
    if (isBooked) {
      day.value = day.value + booking.total;
    }

    if (booking.pickupDate <= lastUpcomingDay && upcomingBookings.length < UPCOMING_LIST_LIMIT) {
      upcomingBookings.push(toUpcomingBooking(booking));
    }
  }

  let next7DaysRides = 0;
  let next7DaysValue = 0;
  for (const day of days) {
    next7DaysRides = next7DaysRides + day.confirmed + day.awaiting;
    next7DaysValue = next7DaysValue + day.value;
    day.value = roundMoney(day.value);
  }

  return {
    days: days,
    bookings: upcomingBookings,
    next7DaysRides: next7DaysRides,
    next7DaysValue: roundMoney(next7DaysValue),
    next30DaysValue: roundMoney(next30DaysValue),
  };
}

// Drivers, suppliers, vehicles aur coupons ki ginti
export function calculateNetwork(
  drivers: ItemWithStatus[],
  suppliers: ItemWithStatus[],
  vehicleTypes: number,
  activeCoupons: number
): NetworkSummary {
  return {
    approvedDrivers: countByStatus(drivers, "approved"),
    totalDrivers: drivers.length,
    approvedSuppliers: countByStatus(suppliers, "approved"),
    totalSuppliers: suppliers.length,
    vehicleTypes: vehicleTypes,
    activeCoupons: activeCoupons,
  };
}
