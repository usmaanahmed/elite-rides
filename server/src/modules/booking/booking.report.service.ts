// Dashboard / reports ke liye bookings parhna. Yahan se koi booking badalti nahi.
// Alag file is liye hai ke dashboard module ko poori booking.service (emails, quotes, payments) import na karni pare
import { getDateParts } from "../../utils/getDateParts.js";
import { countBookings, findBookingsForReport, findCustomerEmails } from "./booking.repository.js";
import { BookingRecord, ReportBooking } from "./booking.types.js";

// "Khuli" bookings: quotation, payment ka intezar (pending) ya confirmed. Inka pickup abhi hona hai
const OPEN_STATUSES = ["quote_requested", "pending", "confirmed"];

// Bohat purani bookings me extras nahi hote, unke liye "koi extra nahi"
const NO_EXTRAS = {
  babySeats: 0,
  boosterSeats: 0,
  meetAndGreet: false,
  extraLuggage: 0,
  specialLuggage: 0,
  wheelchair: false,
  pet: false,
};

// Database wali booking ko report ke chhote format me badalta hai
function toReportBooking(record: BookingRecord): ReportBooking {
  return {
    id: record._id.toString(),
    bookingNumber: record.bookingNumber,
    status: record.status,
    customerName: record.customer.name,
    customerEmail: record.customer.email,
    tripType: record.tripType,
    tourName: record.tourName || "",
    pickup: record.pickup,
    dropoff: record.dropoff || "",
    pickupDate: record.pickupDate,
    pickupTime: record.pickupTime,
    passengers: record.passengers,
    vehicleName: record.vehicleName,
    extras: record.extras || NO_EXTRAS,
    flightNo: record.flightNo || "",
    distanceMiles: record.distanceMiles || 0,
    total: record.total,
    couponCode: record.couponCode || "",
    couponDiscount: record.couponDiscount || 0,
    waitingCharge: record.waitingCharge || 0,
    paymentMethod: record.paymentMethod,
    paymentStatus: record.paymentStatus,
    amountPaid: record.amountPaid || 0,
    createdDay: getDateParts(record.createdAt).day,
  };
}

// Database ki list ko report bookings ki list banata hai
function toReportBookings(records: unknown[]): ReportBooking[] {
  const bookings: ReportBooking[] = [];
  for (const record of records) {
    bookings.push(toReportBooking(record as BookingRecord));
  }
  return bookings;
}

// Jin bookings ka pickup firstDay se lastDay tak hai (dono din shamil), har status ki
export async function getBookingsByPickupDates(firstDay: string, lastDay: string): Promise<ReportBooking[]> {
  const records = await findBookingsForReport({ pickupDate: { $gte: firstDay, $lte: lastDay } });
  return toReportBookings(records);
}

// Khuli bookings (quotation, pending, confirmed) jin ka pickup firstDay ya us ke baad hai
export async function getOpenBookingsFrom(firstDay: string): Promise<ReportBooking[]> {
  const records = await findBookingsForReport({ status: { $in: OPEN_STATUSES }, pickupDate: { $gte: firstDay } });
  return toReportBookings(records);
}

// Completed rides jin ki poori payment abhi tak nahi aayi
export async function getUnpaidCompletedBookings(): Promise<ReportBooking[]> {
  const records = await findBookingsForReport({ status: "completed", paymentStatus: { $ne: "paid" } });
  return toReportBookings(records);
}

// Confirmed bookings jin ka pickup din guzar chuka hai. Admin ko inhein "completed" ya "cancelled" karna hai
export async function countPastConfirmedBookings(today: string): Promise<number> {
  return countBookings({ status: "confirmed", pickupDate: { $lt: today } });
}

// In emails me se kin customers ki beforeDay se pehle bhi booking thi (quotation nahi, asli booking)
export async function getReturningCustomerEmails(emails: string[], beforeDay: string): Promise<string[]> {
  if (emails.length === 0) {
    return [];
  }

  const foundEmails = await findCustomerEmails({
    "customer.email": { $in: emails },
    pickupDate: { $lt: beforeDay },
    status: { $ne: "quote_requested" },
  });
  return foundEmails as string[];
}
