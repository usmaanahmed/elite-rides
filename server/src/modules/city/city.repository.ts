// City ke database queries (sirf queries, koi business logic nahi)
import { City } from "./city.model.js";
import { CityInput } from "./city.types.js";

type CityData = CityInput & { imageFileNames: string[] };

export function findAllCities() {
  return City.find().sort({ name: 1 }).lean();
}

export function findCityById(id: string) {
  return City.findById(id).lean();
}

export function createCity(data: CityData) {
  return City.create(data);
}

export function updateCityById(id: string, data: CityData) {
  return City.findByIdAndUpdate(id, data, { returnDocument: "after" }).lean();
}

export function deleteCityById(id: string) {
  return City.findByIdAndDelete(id).lean();
}
