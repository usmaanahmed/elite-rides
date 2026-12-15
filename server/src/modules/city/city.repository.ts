// City ke database queries (sirf queries, koi business logic nahi)
import { City } from "./city.model.js";
import { CityInput } from "./city.types.js";

type CityData = CityInput & { imageFileNames: string[] };

// Admin ki lagayi hui tarteeb se (sortOrder), barabar hone par naam se
export function findAllCities() {
  return City.find().sort({ sortOrder: 1, name: 1 }).lean();
}

// Sab se bada sortOrder (nayi city sab se aakhir me lagane ke liye). Koi city na ho to 0
export async function findHighestSortOrder(): Promise<number> {
  const lastCity = await City.findOne().sort({ sortOrder: -1 }).lean();
  if (lastCity && lastCity.sortOrder) {
    return lastCity.sortOrder;
  }
  return 0;
}

// Cities ki nayi tarteeb save karta hai: list me jo pehli id hai us ka sortOrder 1, doosri ka 2, ...
export async function saveCityOrder(cityIds: string[]): Promise<void> {
  const updates = cityIds.map((cityId, index) => ({
    updateOne: { filter: { _id: cityId }, update: { sortOrder: index + 1 } },
  }));
  await City.bulkWrite(updates);
}

export function findCityById(id: string) {
  return City.findById(id).lean();
}

export function createCity(data: CityData & { sortOrder: number }) {
  return City.create(data);
}

export function updateCityById(id: string, data: CityData) {
  return City.findByIdAndUpdate(id, data, { returnDocument: "after" }).lean();
}

export function deleteCityById(id: string) {
  return City.findByIdAndDelete(id).lean();
}
