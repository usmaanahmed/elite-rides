// Station ke database queries (sirf queries, koi business logic nahi)
import { Station } from "./station.model.js";
import { StationInput } from "./station.types.js";

// Admin ki lagayi hui tarteeb se (sortOrder), barabar hone par naam se
export function findAllStations() {
  return Station.find().sort({ sortOrder: 1, name: 1 }).lean();
}

// Sab se bada sortOrder (nayi station sab se aakhir me lagane ke liye). Koi station na ho to 0
export async function findHighestSortOrder(): Promise<number> {
  const lastStation = await Station.findOne().sort({ sortOrder: -1 }).lean();
  if (lastStation && lastStation.sortOrder) {
    return lastStation.sortOrder;
  }
  return 0;
}

// Stations ki nayi tarteeb save karta hai: list me jo pehli id hai us ka sortOrder 1, doosri ka 2, ...
export async function saveStationOrder(stationIds: string[]): Promise<void> {
  const updates = stationIds.map((stationId, index) => ({
    updateOne: { filter: { _id: stationId }, update: { sortOrder: index + 1 } },
  }));
  await Station.bulkWrite(updates);
}

export function findStationById(id: string) {
  return Station.findById(id).lean();
}

export function createStation(data: StationInput & { imageFileNames: string[]; sortOrder: number }) {
  return Station.create(data);
}

export function updateStationById(id: string, data: StationInput & { imageFileNames: string[] }) {
  return Station.findByIdAndUpdate(id, data, { returnDocument: "after" }).lean();
}

export function deleteStationById(id: string) {
  return Station.findByIdAndDelete(id).lean();
}
