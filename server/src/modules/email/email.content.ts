// Booking confirmation ka data jo email aur PDF dono me same dikhta hai:
// brand colors, company info, pickup instructions aur booking ki details ke sections
import fs from "fs";
import path from "path";
import { BookingResponse } from "../booking/booking.types.js";
import { QuoteExtras } from "../quote/quote.types.js";
import { DetailField, DetailSection, PriceRow } from "./email.types.js";

// Website (client/src/index.css) wale colors
export const BRAND_COLORS = {
  night: "#0a0b0e",
  nightRaised: "#121419",
  accent: "#fc6203",
  accentInk: "#c24a00",
  accentBright: "#ff8a3d",
  accentSoft: "#fff1e6",
  ink: "#0d1017",
  muted: "#6b7180",
  line: "#e6e8ec",
  surfaceMuted: "#f9fafb",
  page: "#f2f3f5",
  white: "#ffffff",
};

// Company ki contact details (website ke footer jaisi)
export const COMPANY_INFO = {
  tagline: "Professional Airport Transfers | Private Hire | Chauffeur Services",
  websiteText: "www.elitelondonrides.co.uk",
  websiteUrl: "https://www.elitelondonrides.co.uk",
  phone: "+44 20 3355 1345",
  email: "admin@elitelondonrides.co.uk",
};

// Pickup se pehle customer ke liye zaroori hidayat
export const PICKUP_INSTRUCTIONS = [
  "Our driver will contact you before the scheduled pickup time.",
  "Please ensure your mobile phone is switched on and accessible.",
  "Please be ready at the agreed pickup location at the scheduled time.",
];

// Website wala logo (PNG, kyun ke PDF aur kuch email apps WebP nahi dikhate)
export const LOGO_PATH = path.resolve(process.cwd(), "assets", "elite-logo.png");

// Logo ki file maujood hai ya nahi (na ho to email/PDF bina logo ke banti hai)
export function hasLogo(): boolean {
  return fs.existsSync(LOGO_PATH);
}

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// "2026-12-14" ko "Monday, 14 December 2026" banata hai
export function formatTravelDate(date: string): string {
  const parts = date.split("-");
  if (parts.length !== 3) {
    return date;
  }
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  // UTC use karte hain taake server ka timezone din na badle
  const dateObject = new Date(Date.UTC(year, month - 1, day));
  if (isNaN(dateObject.getTime())) {
    return date;
  }
  return DAY_NAMES[dateObject.getUTCDay()] + ", " + day + " " + MONTH_NAMES[month - 1] + " " + year;
}

// "17:30" ko "05:30 PM" banata hai
export function formatPickupTime(time: string): string {
  const parts = time.split(":");
  if (parts.length < 2) {
    return time;
  }
  const hours = Number(parts[0]);
  const minutes = parts[1];
  if (isNaN(hours)) {
    return time;
  }
  let period = "AM";
  if (hours >= 12) {
    period = "PM";
  }
  let hoursIn12 = hours % 12;
  if (hoursIn12 === 0) {
    hoursIn12 = 12;
  }
  const hoursText = String(hoursIn12).padStart(2, "0");
  return hoursText + ":" + minutes + " " + period;
}

// 10 ko "£10.00" aur -5 ko "-£5.00" banata hai
export function formatMoney(currency: string, amount: number): string {
  if (amount < 0) {
    return "-" + currency + Math.abs(amount).toFixed(2);
  }
  return currency + amount.toFixed(2);
}

// Payment method ka customer-friendly naam
export function getPaymentMethodText(booking: BookingResponse): string {
  if (booking.paymentMethod === "pay_card") {
    return "Card";
  }
  return "Pay in car (cash)";
}

// Booking status ka customer-friendly naam
export function getStatusText(booking: BookingResponse): string {
  if (booking.status === "confirmed") {
    return "Confirmed";
  }
  if (booking.status === "completed") {
    return "Completed";
  }
  if (booking.status === "cancelled") {
    return "Cancelled";
  }
  if (booking.status === "quote_requested") {
    return "Quote requested";
  }
  return "Pending";
}

// Trip type ka customer-friendly naam
function getTripTypeText(booking: BookingResponse): string {
  if (booking.tripType === "return") {
    return "Return journey";
  }
  if (booking.tripType === "hourly") {
    return "Hourly hire";
  }
  if (booking.tripType === "tour") {
    return "Tour";
  }
  return "One way";
}

// Chune hue extras ko ek line me likhta hai, e.g. "Child seat × 1, Pet"
function getExtrasText(extras: QuoteExtras): string {
  const items: string[] = [];
  if (extras.babySeats > 0) {
    items.push("Child seat × " + extras.babySeats);
  }
  if (extras.boosterSeats > 0) {
    items.push("Booster seat × " + extras.boosterSeats);
  }
  if (extras.meetAndGreet) {
    items.push("Meet & greet");
  }
  if (extras.extraLuggage > 0) {
    items.push("Extra luggage × " + extras.extraLuggage);
  }
  if (extras.specialLuggage > 0) {
    items.push("Special luggage × " + extras.specialLuggage);
  }
  if (extras.wheelchair) {
    items.push("Wheelchair");
  }
  if (extras.pet) {
    items.push("Pet");
  }
  if (items.length === 0) {
    return "None";
  }
  return items.join(", ");
}

// Upar wala "Booking reference" hissa: reference, payment, status, distance
export function getReferenceFields(booking: BookingResponse): DetailField[] {
  const fields: DetailField[] = [
    { label: "Reference ID", value: booking.bookingNumber },
    { label: "Payment method", value: getPaymentMethodText(booking) },
    { label: "Booking status", value: getStatusText(booking) },
  ];
  if (booking.distanceMiles > 0) {
    fields.push({ label: "Distance", value: booking.distanceMiles + " miles" });
  } else {
    fields.push({ label: "Trip type", value: getTripTypeText(booking) });
  }
  return fields;
}

// Journey ki saari details (date, time, pickup, drop-off, flight, passengers, ...)
export function getJourneySection(booking: BookingResponse): DetailSection {
  const fields: DetailField[] = [];

  if (booking.tripType === "tour") {
    fields.push({ label: "Tour", value: booking.tourName, wide: true });
  }
  fields.push({ label: "Travel date", value: formatTravelDate(booking.pickupDate) });
  fields.push({ label: "Pickup time", value: formatPickupTime(booking.pickupTime) + " (UK time)" });
  fields.push({ label: "Passengers", value: String(booking.passengers) });
  fields.push({ label: "Pickup location", value: booking.pickup, wide: true });

  let stopNumber = 1;
  for (const stop of booking.via) {
    fields.push({ label: "Via stop " + stopNumber, value: stop, wide: true });
    stopNumber = stopNumber + 1;
  }

  if (booking.dropoff !== "") {
    fields.push({ label: "Drop-off location", value: booking.dropoff, wide: true });
  }
  if (booking.returnDate !== "") {
    fields.push({ label: "Return date", value: formatTravelDate(booking.returnDate) });
    fields.push({ label: "Return time", value: formatPickupTime(booking.returnTime) + " (UK time)" });
  }
  if (booking.tripType === "hourly" && booking.hourlyDuration > 0) {
    fields.push({ label: "Duration", value: booking.hourlyDuration + " hours" });
  }

  let flightText = "Not provided";
  if (booking.flightNo !== "") {
    flightText = booking.flightNo;
  }
  fields.push({ label: "Flight number", value: flightText });
  if (booking.arrivalFrom !== "") {
    fields.push({ label: "Arriving from", value: booking.arrivalFrom });
  }
  fields.push({ label: "Luggage", value: booking.luggage + " pieces" });
  fields.push({ label: "Extras requested", value: getExtrasText(booking.extras) });

  if (booking.notes !== "") {
    fields.push({ label: "Additional note", value: booking.notes, wide: true });
  }

  return { title: "Journey information", fields: fields };
}

// Vehicle ki details
export function getVehicleSection(booking: BookingResponse): DetailSection {
  return {
    title: "Vehicle information",
    fields: [
      { label: "Vehicle", value: booking.vehicleName },
      { label: "Trip type", value: getTripTypeText(booking) },
    ],
  };
}

// Customer (lead passenger) se rabta karne ki details
export function getPassengerSection(booking: BookingResponse): DetailSection {
  return {
    title: "Passenger contact details",
    fields: [
      { label: "Lead passenger", value: booking.customer.name },
      { label: "Contact number", value: booking.customer.phone },
      { label: "Email", value: booking.customer.email, wide: true },
    ],
  };
}

// Price breakdown ki rows (extras ki qeemat bhi inhi me hoti hai)
export function getPriceRows(booking: BookingResponse, currency: string): PriceRow[] {
  const rows: PriceRow[] = [];
  for (const line of booking.priceLines) {
    rows.push({ label: line.label, amount: formatMoney(currency, line.amount) });
  }
  return rows;
}
