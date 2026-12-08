// Airport ke database queries (sirf queries, koi business logic nahi)
import { Airport } from "./airport.model.js";
import { AirportInput } from "./airport.types.js";

// Admin ki lagayi hui tarteeb se (sortOrder), barabar hone par naam se
export function findAllAirports() {
  return Airport.find().sort({ sortOrder: 1, name: 1 }).lean();
}

// Sab se bada sortOrder (nayi airport sab se aakhir me lagane ke liye). Koi airport na ho to 0
export async function findHighestSortOrder(): Promise<number> {
  const lastAirport = await Airport.findOne().sort({ sortOrder: -1 }).lean();
  if (lastAirport && lastAirport.sortOrder) {
    return lastAirport.sortOrder;
  }
  return 0;
}

// Airports ki nayi tarteeb save karta hai: list me jo pehli id hai us ka sortOrder 1, doosri ka 2, ...
export async function saveAirportOrder(airportIds: string[]): Promise<void> {
  const updates = airportIds.map((airportId, index) => ({
    updateOne: { filter: { _id: airportId }, update: { sortOrder: index + 1 } },
  }));
  await Airport.bulkWrite(updates);
}

export function findAirportById(id: string) {
  return Airport.findById(id).lean();
}

export function createAirport(data: AirportInput & { imageFileNames: string[]; sortOrder: number }) {
  return Airport.create(data);
}

export function updateAirportById(id: string, data: AirportInput & { imageFileNames: string[] }) {
  return Airport.findByIdAndUpdate(id, data, { returnDocument: "after" }).lean();
}

export function deleteAirportById(id: string) {
  return Airport.findByIdAndDelete(id).lean();
}
