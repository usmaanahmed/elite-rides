// Booking aur booking-number counter ka database structure (Mongoose schemas)
import { model, Schema } from "mongoose";

const priceLineSchema = new Schema(
  {
    label: { type: String, required: true },
    amount: { type: Number, required: true },
  },
  { _id: false }
);

const bookingSchema = new Schema(
  {
    bookingNumber: { type: String, required: true, unique: true },
    status: {
      type: String,
      enum: ["quote_requested", "pending", "confirmed", "completed", "cancelled"],
      required: true,
    },
    customer: {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true, lowercase: true },
      phone: { type: String, required: true, trim: true },
      customerId: { type: String, default: "" },
    },
    // "tour" = customer ne website par koi tour book kiya (price tour ki vehicle price se aati hai)
    tripType: { type: String, enum: ["one_way", "return", "hourly", "tour"], required: true },
    // Sirf tour booking me bhara hota hai, baqi me ""
    tourId: { type: String, default: "" },
    tourName: { type: String, default: "" },
    pickup: { type: String, required: true },
    via: { type: [String], default: [] },
    dropoff: { type: String, default: "" },
    // "YYYY-MM-DD" aur "HH:mm" text me, taake timezone ka masla na ho
    pickupDate: { type: String, required: true },
    pickupTime: { type: String, required: true },
    returnDate: { type: String, default: "" },
    returnTime: { type: String, default: "" },
    hourlyDuration: { type: Number, default: 0 },
    passengers: { type: Number, required: true },
    luggage: { type: Number, default: 0 },
    vehicleId: { type: String, required: true },
    vehicleName: { type: String, required: true },
    extras: {
      babySeats: { type: Number, default: 0 },
      boosterSeats: { type: Number, default: 0 },
      meetAndGreet: { type: Boolean, default: false },
      extraLuggage: { type: Number, default: 0 },
      specialLuggage: { type: Number, default: 0 },
      wheelchair: { type: Boolean, default: false },
      pet: { type: Boolean, default: false },
    },
    flightNo: { type: String, default: "" },
    arrivalFrom: { type: String, default: "" },
    distanceMiles: { type: Number, default: 0 },
    priceLines: { type: [priceLineSchema], default: [] },
    total: { type: Number, required: true },
    couponCode: { type: String, default: "" },
    couponDiscount: { type: Number, default: 0 },
    couponUsageRecorded: { type: Boolean, default: false },
    waitingMinutes: { type: Number, default: 0 },
    waitingCharge: { type: Number, default: 0 },
    paymentMethod: { type: String, enum: ["pay_card", "pay_cash"], required: true },
    paymentStatus: { type: String, enum: ["pending", "partially_paid", "paid"], default: "pending" },
    amountPaid: { type: Number, default: 0 },
    // Stripe checkout ids (cs_...) jin ki payment is booking par lag chuki hai. Same payment dobara na gina jaye
    cardPaymentIds: { type: [String], default: [] },
    notes: { type: String, default: "" },
    // Lamba random code. Customer ka thank-you link isi se booking dhoondta hai (booking number se nahi,
    // taake koi doosron ki bookings na dekh sake). Purani bookings me "" hota hai
    accessToken: { type: String, default: "", index: true },
  },
  { timestamps: true }
);

// Bookings page aur dashboard pickup ke din se dhoondte hain, yeh index un queries ko tez rakhta hai
bookingSchema.index({ pickupDate: 1 });

export const Booking = model("Booking", bookingSchema);

// Booking number ke liye counter. Ek hi document ("booking") jis ka seq har booking par +1 hota hai
const counterSchema = new Schema({
  name: { type: String, required: true, unique: true },
  seq: { type: Number, default: 0 },
});

export const BookingCounter = model("BookingCounter", counterSchema);
