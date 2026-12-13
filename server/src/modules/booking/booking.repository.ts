// Booking ke database queries (sirf queries, koi business logic nahi)
import { Booking, BookingCounter } from "./booking.model.js";
import { NewBookingData } from "./booking.types.js";

// Booking number ka agla sequence number. $inc ek hi step me hota hai, isliye do bookings ko same number nahi milta
export async function getNextBookingSequence(): Promise<number> {
  const counter = await BookingCounter.findOneAndUpdate(
    { name: "booking" },
    { $inc: { seq: 1 } },
    { returnDocument: "after", upsert: true }
  ).lean();
  return counter ? counter.seq : 1;
}

export function createBooking(data: NewBookingData) {
  return Booking.create(data);
}

export function findBookingById(id: string) {
  return Booking.findById(id).lean();
}

export function findBookingByAccessToken(accessToken: string) {
  return Booking.findOne({ accessToken: accessToken }).lean();
}

// filter ek simple MongoDB filter object hai jo service banati hai
export function findBookings(filter: Record<string, unknown>, skip: number, limit: number) {
  return Booking.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean();
}

export function countBookings(filter: Record<string, unknown>) {
  return Booking.countDocuments(filter);
}

// Sirf diye hue fields badalta hai
export function updateBookingById(id: string, fieldsToChange: Record<string, unknown>) {
  return Booking.findByIdAndUpdate(id, { $set: fieldsToChange }, { returnDocument: "after" }).lean();
}

// Diye hue ids ki saari bookings delete karta hai
export function deleteBookingsByIds(ids: string[]) {
  return Booking.deleteMany({ _id: { $in: ids } });
}

// Is vehicle ki kitni bookings abhi active hain (quote requested, pending ya confirmed)
export function countActiveBookingsByVehicle(vehicleId: string) {
  return Booking.countDocuments({
    vehicleId: vehicleId,
    status: { $in: ["quote_requested", "pending", "confirmed"] },
  });
}

// Dashboard ko poori booking nahi chahiye, sirf yeh fields. Is se query halki aur tez rehti hai
const REPORT_FIELDS =
  "bookingNumber status customer tripType tourName pickup dropoff pickupDate pickupTime passengers vehicleName extras flightNo distanceMiles total couponCode couponDiscount waitingCharge paymentMethod paymentStatus amountPaid createdAt";

// Report ke liye bookings, pickup ke din aur time ke hisaab se (pehle wali pehle). filter service banati hai
export function findBookingsForReport(filter: Record<string, unknown>) {
  return Booking.find(filter).select(REPORT_FIELDS).sort({ pickupDate: 1, pickupTime: 1 }).lean();
}

// Filter se milne wali bookings ke alag alag customer emails (har email ek dafa)
export function findCustomerEmails(filter: Record<string, unknown>) {
  return Booking.distinct("customer.email", filter);
}
