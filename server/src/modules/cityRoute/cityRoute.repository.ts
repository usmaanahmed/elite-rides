// City route ke database queries (sirf queries, koi business logic nahi)
import { CityRoute } from "./cityRoute.model.js";
import { CityRouteInput } from "./cityRoute.types.js";

export function findAllCityRoutes() {
  return CityRoute.find().sort({ name: 1 }).lean();
}

export function findCityRouteById(id: string) {
  return CityRoute.findById(id).lean();
}

export function createCityRoute(data: CityRouteInput) {
  return CityRoute.create(data);
}

export function updateCityRouteById(id: string, data: CityRouteInput) {
  return CityRoute.findByIdAndUpdate(id, data, { returnDocument: "after" }).lean();
}

export function deleteCityRouteById(id: string) {
  return CityRoute.findByIdAndDelete(id).lean();
}

export function deleteRoutesByCityId(cityId: string) {
  return CityRoute.deleteMany({ cityId: cityId });
}
