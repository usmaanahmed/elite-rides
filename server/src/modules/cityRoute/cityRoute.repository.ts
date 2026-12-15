// City route ke database queries (sirf queries, koi business logic nahi)
import { CityRoute } from "./cityRoute.model.js";
import { CityRouteInput } from "./cityRoute.types.js";

type CityRouteData = CityRouteInput & { imageFileNames: string[] };
type NewCityRouteData = CityRouteData & { sortOrder: number };

// Routes admin ki chuni hui tarteeb (sortOrder) me, barabar hon to naam se
export function findAllCityRoutes() {
  return CityRoute.find().sort({ sortOrder: 1, name: 1 }).lean();
}

export function findRoutesByCityId(cityId: string) {
  return CityRoute.find({ cityId: cityId }).sort({ sortOrder: 1, name: 1 }).lean();
}

// Ek city ki routes ka ek page (skip = kitni routes chhodni hain, limit = kitni leni hain)
export function findRoutesPageByCityId(cityId: string, skip: number, limit: number) {
  return CityRoute.find({ cityId: cityId }).sort({ sortOrder: 1, name: 1 }).skip(skip).limit(limit).lean();
}

// Ek city ki kul routes
export function countRoutesByCityId(cityId: string) {
  return CityRoute.countDocuments({ cityId: cityId });
}

export function findCityRouteById(id: string) {
  return CityRoute.findById(id).lean();
}

// City ki sab se aakhri route (sab se bada sortOrder), na ho to null
export function findLastRouteOfCity(cityId: string) {
  return CityRoute.findOne({ cityId: cityId }).sort({ sortOrder: -1 }).lean();
}

export function createCityRoute(data: NewCityRouteData) {
  return CityRoute.create(data);
}

export function updateCityRouteById(id: string, data: CityRouteData) {
  return CityRoute.findByIdAndUpdate(id, data, { returnDocument: "after" }).lean();
}

// Sirf route ki jagah (sortOrder) badalta hai
export function updateSortOrderById(id: string, sortOrder: number) {
  return CityRoute.updateOne({ _id: id }, { sortOrder: sortOrder });
}

export function deleteCityRouteById(id: string) {
  return CityRoute.findByIdAndDelete(id).lean();
}

export function deleteRoutesByCityId(cityId: string) {
  return CityRoute.deleteMany({ cityId: cityId });
}
