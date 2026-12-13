// Booking ki business logic
import { randomBytes } from "crypto";
import { isValidObjectId } from "mongoose";
import { AppError } from "../../utils/AppError.js";
import { getCityById } from "../city/city.service.js";
import { getCityRouteById } from "../cityRoute/cityRoute.service.js";
import { getEventById } from "../event/event.service.js";
import { getAirportRouteById } from "../airportRoute/airportRoute.service.js";
import { roundMoney } from "../../utils/roundMoney.js";
import { recordCouponUsage } from "../coupon/coupon.service.js";
import { createQuote } from "../quote/quote.service.js";
import { sendBookingConfirmedEmail, sendBookingQuotationEmail } from "../email/email.service.js";
import { isPickupFarEnough } from "../../utils/isPickupFarEnough.js";
import { getDistanceInMiles } from "../quote/distance.service.js";
import { getSettings } from "../setting/setting.service.js";
import { getPortRouteById } from "../portRoute/portRoute.service.js";
import { getStationRouteById } from "../stationRoute/stationRoute.service.js";
import { getTourById, getTourPriceForVehicle } from "../tour/tour.service.js";
import { getAllVehicles } from "../vehicle/vehicle.service.js";
import {
  countBookings,
  createBooking as saveBooking,
  deleteBookingsByIds,
  findBookingByAccessToken,
  findBookingById,
  findBookings,
  getNextBookingSequence,
  updateBookingById,
} from "./booking.repository.js";
import {
  BookingListQuery,
  BookingListResponse,
  BookingRecord,
  BookingResponse,
  BookingStatus,
  CreateBookingInput,
  CreateFixedPriceBookingInput,
  CreateTourBookingInput,
  FixedPriceSourceType,
  NewBookingData,
  PaymentMethod,
  PaymentStatus,
} from "./booking.types.js";

// Status kahan se kahan ja sakta hai. Completed aur cancelled booking aage nahi badalti
const ALLOWED_STATUS_CHANGES: Record<BookingStatus, BookingStatus[]> = {
  quote_requested: ["confirmed", "cancelled"],
  pending: ["confirmed", "cancelled"],
  confirmed: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

const WAITING_LINE_LABEL = "Waiting time";

// Database wali booking ko frontend ke format me badalta hai
function toBookingResponse(record: BookingRecord): BookingResponse {
  return {
    id: record._id.toString(),
    bookingNumber: record.bookingNumber,
    status: record.status,
    customer: record.customer,
    tripType: record.tripType,
    // Purani bookings me yeh do fields nahi hote
    tourId: record.tourId || "",
    tourName: record.tourName || "",
    pickup: record.pickup,
    via: record.via,
    dropoff: record.dropoff,
    pickupDate: record.pickupDate,
    pickupTime: record.pickupTime,
    returnDate: record.returnDate,
    returnTime: record.returnTime,
    hourlyDuration: record.hourlyDuration,
    passengers: record.passengers,
    luggage: record.luggage,
    vehicleId: record.vehicleId,
    vehicleName: record.vehicleName,
    extras: record.extras,
    flightNo: record.flightNo,
    arrivalFrom: record.arrivalFrom,
    distanceMiles: record.distanceMiles,
    priceLines: record.priceLines,
    total: record.total,
    couponCode: record.couponCode,
    couponDiscount: record.couponDiscount,
    waitingMinutes: record.waitingMinutes,
    waitingCharge: record.waitingCharge,
    paymentMethod: record.paymentMethod,
    paymentStatus: record.paymentStatus,
    amountPaid: record.amountPaid,
    balanceDue: roundMoney(record.total - record.amountPaid),
    // Purani bookings me yeh do fields nahi hote
    cardPaymentIds: record.cardPaymentIds || [],
    notes: record.notes,
    accessToken: record.accessToken || "",
    createdAt: record.createdAt.toISOString(),
  };
}

// 48 characters ka random code (hex), jo guess nahi ho sakta
function createAccessToken(): string {
  return randomBytes(24).toString("hex");
}

// id sahi hai aur booking mojood hai to wapas karta hai, warna 404
async function getBookingRecordOrFail(id: string): Promise<BookingRecord> {
  if (!isValidObjectId(id)) {
    throw new AppError("Booking not found", 404);
  }
  const record = await findBookingById(id);
  if (!record) {
    throw new AppError("Booking not found", 404);
  }
  return record as unknown as BookingRecord;
}

// "ELR" + 6 digit number, e.g. "ELR000042"
function makeBookingNumber(prefix: string, sequence: number): string {
  return prefix + String(sequence).padStart(6, "0");
}

// Search text me regex ke khaas characters ko normal text bana deta hai
function escapeRegexText(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Booking confirm hone par coupon ka usedCount +1 (sirf ek baar)
async function recordCouponUsageOnce(booking: BookingRecord): Promise<boolean> {
  if (booking.couponCode === "" || booking.couponUsageRecorded) {
    return booking.couponUsageRecorded;
  }
  await recordCouponUsage(booking.couponCode, booking.couponDiscount);
  return true;
}

// ---------- Create ----------

// Pickup isse kam ghanton me ho to booking confirm nahi hoti, sirf quotation banti hai
const MINIMUM_HOURS_FOR_CONFIRMED_BOOKING = 3;

// Booking ka shuru ka status. Quotation ban jati hai (admin approve karega) agar:
// "Is Quotation" setting on ho, ya pickup abhi se 3 ghante se kam door ho.
// Warna: gaari me payment = foran confirmed, card = payment aane tak pending
async function getStartingStatus(
  paymentMethod: PaymentMethod,
  pickupDate: string,
  pickupTime: string
): Promise<BookingStatus> {
  const settings = await getSettings();
  if (settings.general.isQuotation) {
    return "quote_requested";
  }
  if (!isPickupFarEnough(pickupDate, pickupTime, MINIMUM_HOURS_FOR_CONFIRMED_BOOKING)) {
    return "quote_requested";
  }
  if (paymentMethod === "pay_cash") {
    return "confirmed";
  }
  return "pending";
}

// Naya booking number banata hai, e.g. "ELR000042"
async function createNextBookingNumber(): Promise<string> {
  const settings = await getSettings();
  const sequence = await getNextBookingSequence();
  return makeBookingNumber(settings.general.bookingNumberPrefix, sequence);
}

// Booking database me save karta hai. Foran confirmed booking par coupon use ho jata hai
async function saveNewBooking(newBooking: NewBookingData): Promise<BookingResponse> {
  const created = await saveBooking(newBooking);
  let record = created.toObject() as unknown as BookingRecord;

  if (record.status === "confirmed") {
    const wasRecorded = await recordCouponUsageOnce(record);
    if (wasRecorded) {
      await updateBookingById(record._id.toString(), { couponUsageRecorded: true });
      record = { ...record, couponUsageRecorded: true };
    }
  }

  const response = toBookingResponse(record);
  if (record.status === "confirmed") {
    // Email ka intezar nahi karte: customer ko foran jawab milta hai
    void sendBookingConfirmedEmail(response);
  }
  if (record.status === "quote_requested") {
    // Customer aur company dono ko quotation ki email
    void sendBookingQuotationEmail(response);
  }
  return response;
}

// Tour ki booking. Price tour me chuni hui vehicle ki price hoti hai (frontend se price nahi aati)
export async function createTourBooking(input: CreateTourBookingInput): Promise<BookingResponse> {
  const tour = await getTourById(input.tourId);

  const tourPrice = getTourPriceForVehicle(tour, input.vehicleId);
  const vehicles = await getAllVehicles();
  const vehicle = vehicles.find((item) => item.id === input.vehicleId);
  if (tourPrice === null || !vehicle) {
    throw new AppError("This vehicle is not available for this tour", 400);
  }

  if (input.passengers > vehicle.passengerCapacity) {
    throw new AppError(`This vehicle takes up to ${vehicle.passengerCapacity} passengers. Please choose a bigger vehicle.`, 400);
  }
  if (input.luggage > vehicle.luggageCapacity) {
    throw new AppError(`This vehicle takes up to ${vehicle.luggageCapacity} large bags. Please choose a bigger vehicle.`, 400);
  }

  const newBooking: NewBookingData = {
    bookingNumber: await createNextBookingNumber(),
    status: await getStartingStatus(input.paymentMethod, input.tourDate, input.pickupTime),
    customer: input.customer,
    tripType: "tour",
    tourId: tour.id,
    tourName: tour.title,
    pickup: input.pickup,
    via: [],
    dropoff: "",
    pickupDate: input.tourDate,
    pickupTime: input.pickupTime,
    returnDate: "",
    returnTime: "",
    hourlyDuration: 0,
    passengers: input.passengers,
    luggage: input.luggage,
    vehicleId: vehicle.id,
    vehicleName: vehicle.name,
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
    arrivalFrom: "",
    distanceMiles: 0,
    priceLines: [{ label: tour.title + " (" + vehicle.name + ")", amount: tourPrice }],
    total: tourPrice,
    couponCode: "",
    couponDiscount: 0,
    couponUsageRecorded: false,
    waitingMinutes: 0,
    waitingCharge: 0,
    paymentMethod: input.paymentMethod,
    paymentStatus: "pending",
    amountPaid: 0,
    cardPaymentIds: [],
    notes: input.notes,
    accessToken: createAccessToken(),
  };

  return saveNewBooking(newBooking);
}

// Fixed price ki jagah: uska naam aur har vehicle ki price.
// pickup / dropoff sirf city route me bharte hain ("" = customer ka likha hua address use hota hai)
interface FixedPriceSource {
  name: string;
  prices: { vehicleId: string; price: number }[];
  pickup?: string;
  dropoff?: string;
}

// Fixed price ki jagah (airport route, station route, port route ya city route)
async function getFixedPriceSource(
  sourceType: FixedPriceSourceType,
  sourceId: string
): Promise<FixedPriceSource> {
  if (sourceType === "cityRoute") {
    // City route me pickup (city ki location) aur drop-off (route ki location) admin ne tay ki hoti hain
    const cityRoute = await getCityRouteById(sourceId);
    const city = await getCityById(cityRoute.cityId);
    return { name: cityRoute.name, prices: cityRoute.prices, pickup: city.address, dropoff: cityRoute.address };
  }
  if (sourceType === "event") {
    // Event me drop-off (event ki location) admin ne tay ki hoti hai, pickup customer ka apna hota hai
    const event = await getEventById(sourceId);
    return { name: event.name, prices: event.prices, dropoff: event.address };
  }
  if (sourceType === "portRoute") {
    const portRoute = await getPortRouteById(sourceId);
    return { name: portRoute.name, prices: portRoute.prices };
  }
  if (sourceType === "stationRoute") {
    const stationRoute = await getStationRouteById(sourceId);
    return { name: stationRoute.name, prices: stationRoute.prices };
  }
  const airportRoute = await getAirportRouteById(sourceId);
  return { name: airportRoute.name, prices: airportRoute.prices };
}

// Fixed price booking ka distance (miles) Google se nikalta hai.
// Agar Google na de sake to booking nahi rukti, distance 0 rehta hai
async function getFixedPriceDistance(pickup: string, dropoff: string): Promise<number> {
  if (pickup === "" || dropoff === "") {
    return 0;
  }
  try {
    return await getDistanceInMiles(pickup, [], dropoff);
  } catch (error) {
    console.log("Could not find distance for fixed price booking", error);
    return 0;
  }
}

// Fixed price booking (airport route, station route ya port route). Price us jagah ki chuni hui vehicle ki price hoti hai (frontend se price nahi aati).
// Trip type "one_way" hai kyunke pickup se drop-off tak ek hi safar hai
export async function createFixedPriceBooking(input: CreateFixedPriceBookingInput): Promise<BookingResponse> {
  const source = await getFixedPriceSource(input.sourceType, input.sourceId);

  const sourcePrice = source.prices.find((item) => item.vehicleId === input.vehicleId);
  const vehicles = await getAllVehicles();
  const vehicle = vehicles.find((item) => item.id === input.vehicleId);
  if (!sourcePrice || !vehicle) {
    throw new AppError("This vehicle is not available at " + source.name, 400);
  }

  if (input.passengers > vehicle.passengerCapacity) {
    throw new AppError(`This vehicle takes up to ${vehicle.passengerCapacity} passengers. Please choose a bigger vehicle.`, 400);
  }
  if (input.luggage > vehicle.luggageCapacity) {
    throw new AppError(`This vehicle takes up to ${vehicle.luggageCapacity} large bags. Please choose a bigger vehicle.`, 400);
  }

  const pickupAddress = source.pickup || input.pickup;
  const dropoffAddress = source.dropoff || input.dropoff;
  const distanceMiles = await getFixedPriceDistance(pickupAddress, dropoffAddress);

  const newBooking: NewBookingData = {
    bookingNumber: await createNextBookingNumber(),
    status: await getStartingStatus(input.paymentMethod, input.date, input.pickupTime),
    customer: input.customer,
    tripType: "one_way",
    tourId: "",
    tourName: "",
    pickup: pickupAddress,
    via: [],
    dropoff: dropoffAddress,
    pickupDate: input.date,
    pickupTime: input.pickupTime,
    returnDate: "",
    returnTime: "",
    hourlyDuration: 0,
    passengers: input.passengers,
    luggage: input.luggage,
    vehicleId: vehicle.id,
    vehicleName: vehicle.name,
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
    arrivalFrom: "",
    distanceMiles: distanceMiles,
    priceLines: [{ label: source.name + " fixed price (" + vehicle.name + ")", amount: sourcePrice.price }],
    total: sourcePrice.price,
    couponCode: "",
    couponDiscount: 0,
    couponUsageRecorded: false,
    waitingMinutes: 0,
    waitingCharge: 0,
    paymentMethod: input.paymentMethod,
    paymentStatus: "pending",
    amountPaid: 0,
    cardPaymentIds: [],
    notes: input.notes,
    accessToken: createAccessToken(),
  };

  return saveNewBooking(newBooking);
}

// Booking banata hai. Price frontend se nahi aati: server dobara quote nikalta hai
export async function createBooking(input: CreateBookingInput): Promise<BookingResponse> {
  const quote = await createQuote({ ...input.quote, vehicleId: input.vehicleId });
  const vehicleQuote = quote.vehicles[0];
  if (!vehicleQuote.available) {
    throw new AppError(vehicleQuote.unavailableReason, 400);
  }

  const newBooking: NewBookingData = {
    bookingNumber: await createNextBookingNumber(),
    status: await getStartingStatus(input.paymentMethod, input.quote.pickupDate, input.quote.pickupTime),
    customer: input.customer,
    tripType: input.quote.tripType,
    tourId: "",
    tourName: "",
    pickup: input.quote.pickup,
    via: input.quote.via,
    dropoff: input.quote.dropoff,
    pickupDate: input.quote.pickupDate,
    pickupTime: input.quote.pickupTime,
    returnDate: input.quote.returnDate,
    returnTime: input.quote.returnTime,
    hourlyDuration: input.quote.hourlyDuration,
    passengers: input.quote.passengers,
    luggage: input.luggage,
    vehicleId: vehicleQuote.vehicleId,
    vehicleName: vehicleQuote.vehicleName,
    extras: input.quote.extras,
    flightNo: input.flightNo,
    arrivalFrom: input.arrivalFrom,
    distanceMiles: quote.distanceMiles,
    // Price ka snapshot: ab rates badlen to is booking ki price nahi badlegi
    priceLines: vehicleQuote.lines,
    total: vehicleQuote.total,
    couponCode: input.quote.couponCode,
    couponDiscount: vehicleQuote.couponDiscount,
    couponUsageRecorded: false,
    waitingMinutes: 0,
    waitingCharge: 0,
    paymentMethod: input.paymentMethod,
    paymentStatus: "pending",
    amountPaid: 0,
    cardPaymentIds: [],
    notes: input.notes,
    accessToken: createAccessToken(),
  };

  return saveNewBooking(newBooking);
}

// ---------- Read ----------

export async function getBookingList(query: BookingListQuery): Promise<BookingListResponse> {
  const filter: Record<string, unknown> = {};

  if (query.status !== "") {
    filter.status = query.status;
  }
  if (query.paymentStatus !== "") {
    filter.paymentStatus = query.paymentStatus;
  }
  if (query.dateFrom !== "" || query.dateTo !== "") {
    const dateRange: Record<string, string> = {};
    if (query.dateFrom !== "") {
      dateRange.$gte = query.dateFrom;
    }
    if (query.dateTo !== "") {
      dateRange.$lte = query.dateTo;
    }
    filter.pickupDate = dateRange;
  }
  if (query.search !== "") {
    const pattern = new RegExp(escapeRegexText(query.search), "i");
    filter.$or = [
      { bookingNumber: pattern },
      { "customer.name": pattern },
      { "customer.email": pattern },
      { "customer.phone": pattern },
      { pickup: pattern },
      { dropoff: pattern },
    ];
  }

  const skip = (query.page - 1) * query.limit;
  const records = await findBookings(filter, skip, query.limit);
  const total = await countBookings(filter);

  return {
    items: records.map((record) => toBookingResponse(record as unknown as BookingRecord)),
    total: total,
    page: query.page,
    limit: query.limit,
  };
}

export async function getBookingDetails(id: string): Promise<BookingResponse> {
  const record = await getBookingRecordOrFail(id);
  return toBookingResponse(record);
}

// Customer ke thank-you link wala code se booking. Code galat ho to 404
export async function getBookingByAccessToken(accessToken: string): Promise<BookingResponse> {
  // Sirf 48 hex characters wala code hi dhoondte hain ("" ya ajeeb text nahi)
  if (!/^[a-f0-9]{48}$/.test(accessToken)) {
    throw new AppError("Booking not found", 404);
  }
  const record = await findBookingByAccessToken(accessToken);
  if (!record) {
    throw new AppError("Booking not found", 404);
  }
  return toBookingResponse(record as unknown as BookingRecord);
}

// ---------- Status ----------

export async function changeBookingStatus(id: string, newStatus: BookingStatus): Promise<BookingResponse> {
  const booking = await getBookingRecordOrFail(id);

  const allowedStatuses = ALLOWED_STATUS_CHANGES[booking.status];
  if (!allowedStatuses.includes(newStatus)) {
    throw new AppError(`A ${booking.status.replace("_", " ")} booking cannot be changed to ${newStatus}`, 400);
  }

  const fieldsToChange: Record<string, unknown> = { status: newStatus };

  // Confirm hone par coupon ka usedCount +1
  if (newStatus === "confirmed") {
    fieldsToChange.couponUsageRecorded = await recordCouponUsageOnce(booking);
  }

  const updated = await updateBookingById(id, fieldsToChange);
  const response = toBookingResponse(updated as unknown as BookingRecord);
  if (newStatus === "confirmed") {
    void sendBookingConfirmedEmail(response);
  }
  return response;
}

export async function cancelBooking(id: string): Promise<BookingResponse> {
  return changeBookingStatus(id, "cancelled");
}

// Selected bookings delete karta hai. Galat ids ignore hoti hain. Kitni delete hui wo number wapas deta hai
export async function deleteManyBookings(ids: string[]): Promise<number> {
  const validIds = ids.filter((id) => isValidObjectId(id));
  if (validIds.length === 0) {
    throw new AppError("No valid bookings selected", 400);
  }
  const result = await deleteBookingsByIds(validIds);
  return result.deletedCount;
}

// ---------- Waiting time ----------

// Job ke baad waiting time ka charge (har 5 minute ka price) booking ke total me jorta hai.
// Dobara bhejne par purana waiting charge badal jata hai (double nahi lagta)
export async function setWaitingTime(id: string, minutes: number): Promise<BookingResponse> {
  const booking = await getBookingRecordOrFail(id);

  if (booking.status !== "confirmed" && booking.status !== "completed") {
    throw new AppError("Waiting time can only be added to a confirmed or completed booking", 400);
  }

  const settings = await getSettings();
  const pricePer5Minutes = settings.extras.waitingPricePer5Minutes;
  if (minutes > 0 && pricePer5Minutes <= 0) {
    throw new AppError("Set the waiting price in Settings first", 400);
  }

  // Aadha 5 minute bhi poora 5 minute gina jata hai
  const waitingCharge = roundMoney(Math.ceil(minutes / 5) * pricePer5Minutes);

  const lines = booking.priceLines.filter((line) => line.label !== WAITING_LINE_LABEL);
  if (waitingCharge > 0) {
    lines.push({ label: WAITING_LINE_LABEL, amount: waitingCharge });
  }

  const totalWithoutWaiting = roundMoney(booking.total - booking.waitingCharge);
  const updated = await updateBookingById(id, {
    waitingMinutes: minutes,
    waitingCharge: waitingCharge,
    priceLines: lines,
    total: roundMoney(totalWithoutWaiting + waitingCharge),
  });
  return toBookingResponse(updated as unknown as BookingRecord);
}

// ---------- Payment ----------

// Admin payment status badalta hai (e.g. gaari me cash mil gaya). Card payment Phase 13 me webhook se aayegi
export async function updatePayment(id: string, paymentStatus: PaymentStatus, amountPaid: number): Promise<BookingResponse> {
  const booking = await getBookingRecordOrFail(id);

  let paidAmount = 0;
  if (paymentStatus === "paid") {
    paidAmount = booking.total;
  } else if (paymentStatus === "partially_paid") {
    if (amountPaid <= 0 || amountPaid >= booking.total) {
      throw new AppError("amountPaid: Enter an amount more than 0 and less than the total", 400);
    }
    paidAmount = roundMoney(amountPaid);
  }

  const updated = await updateBookingById(id, { paymentStatus: paymentStatus, amountPaid: paidAmount });
  return toBookingResponse(updated as unknown as BookingRecord);
}

// Stripe ne card payment pakki kar di (sirf webhook se call hota hai, frontend se kabhi nahi).
// paymentId Stripe checkout ka id (cs_...) hai: Stripe same event do baar bheje to dobara nahi jorte
export async function recordCardPayment(id: string, amount: number, paymentId: string): Promise<void> {
  const booking = await getBookingRecordOrFail(id);

  const oldPaymentIds = booking.cardPaymentIds || [];
  if (oldPaymentIds.includes(paymentId)) {
    return;
  }

  const amountPaid = roundMoney(booking.amountPaid + amount);
  let paymentStatus: PaymentStatus = "partially_paid";
  if (amountPaid >= booking.total) {
    paymentStatus = "paid";
  }

  const fieldsToChange: Record<string, unknown> = {
    amountPaid: amountPaid,
    paymentStatus: paymentStatus,
    cardPaymentIds: [...oldPaymentIds, paymentId],
  };

  // Payment ka intezar karti booking ab confirmed hai (coupon bhi ab use hua)
  if (booking.status === "pending") {
    fieldsToChange.status = "confirmed";
    fieldsToChange.couponUsageRecorded = await recordCouponUsageOnce(booking);
  }

  const updated = await updateBookingById(id, fieldsToChange);

  if (booking.status === "pending") {
    void sendBookingConfirmedEmail(toBookingResponse(updated as unknown as BookingRecord));
  }
}
