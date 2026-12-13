// Dashboard ke hisaab ke bunyadi qaide: kaun si booking kis ginti me aati hai, aur chhote helpers.
// Saari dashboard files yahi qaide use karti hain, taake har number ek hi tareeqe se gina jaye
import { ReportBooking } from "../booking/booking.types.js";

// Quotation abhi booking nahi bani, aur cancelled booking se kamai nahi hoti.
// Pending, confirmed aur completed bookings ki price "revenue" me ginti hai
export function isBillableBooking(booking: ReportBooking): boolean {
  return booking.status === "pending" || booking.status === "confirmed" || booking.status === "completed";
}

// a / b, lekin b = 0 ho to 0 (zero se divide karne par error ya "NaN" aata hai)
export function safeDivide(amount: number, total: number): number {
  if (total === 0) {
    return 0;
  }
  return amount / total;
}

// Ek customer ki pehchaan: email (har booking me zaroori hai), na ho to naam
export function getCustomerKey(booking: ReportBooking): string {
  if (booking.customerEmail !== "") {
    return booking.customerEmail;
  }
  return booking.customerName.toLowerCase();
}

// Address ka pehla hissa: "Heathrow Airport (LHR), Hounslow TW6 2GA, UK" -> "Heathrow Airport (LHR)"
export function getShortAddress(address: string): string {
  return address.split(",")[0].trim();
}

// Airport transfer: pickup ya drop-off ke address me "airport" likha ho, ya customer ne flight number diya ho
export function isAirportTrip(booking: ReportBooking): boolean {
  const hasAirportAddress = /airport/i.test(booking.pickup) || /airport/i.test(booking.dropoff);
  return hasAirportAddress || booking.flightNo.trim() !== "";
}

// Do dinon ke beech kitne din hain: ("2026-12-10", "2026-12-14") -> 4
export function getDaysBetween(fromDay: string, toDay: string): number {
  const oneDayInMs = 24 * 60 * 60 * 1000;
  const fromTime = new Date(fromDay + "T00:00:00Z").getTime();
  const toTime = new Date(toDay + "T00:00:00Z").getTime();
  return Math.round((toTime - fromTime) / oneDayInMs);
}
