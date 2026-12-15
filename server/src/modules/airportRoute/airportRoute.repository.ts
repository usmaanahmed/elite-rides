// Airport route ke database queries (sirf queries, koi business logic nahi)
import { AirportRoute } from "./airportRoute.model.js";
import { AirportRouteInput } from "./airportRoute.types.js";

type AirportRouteData = AirportRouteInput & { imageFileNames: string[] };
type NewAirportRouteData = AirportRouteData & { sortOrder: number };

// Routes admin ki chuni hui tarteeb (sortOrder) me, barabar hon to naam se
export function findAllAirportRoutes() {
  return AirportRoute.find().sort({ sortOrder: 1, name: 1 }).lean();
}

export function findRoutesByAirportId(airportId: string) {
  return AirportRoute.find({ airportId: airportId }).sort({ sortOrder: 1, name: 1 }).lean();
}

// Ek airport ki routes ka ek page (skip = kitni routes chhodni hain, limit = kitni leni hain)
export function findRoutesPageByAirportId(airportId: string, skip: number, limit: number) {
  return AirportRoute.find({ airportId: airportId }).sort({ sortOrder: 1, name: 1 }).skip(skip).limit(limit).lean();
}

// Ek airport ki kul routes
export function countRoutesByAirportId(airportId: string) {
  return AirportRoute.countDocuments({ airportId: airportId });
}

export function findAirportRouteById(id: string) {
  return AirportRoute.findById(id).lean();
}

// Airport ki sab se aakhri route (sab se bada sortOrder), na ho to null
export function findLastRouteOfAirport(airportId: string) {
  return AirportRoute.findOne({ airportId: airportId }).sort({ sortOrder: -1 }).lean();
}

export function createAirportRoute(data: NewAirportRouteData) {
  return AirportRoute.create(data);
}

export function updateAirportRouteById(id: string, data: AirportRouteData) {
  return AirportRoute.findByIdAndUpdate(id, data, { returnDocument: "after" }).lean();
}

// Sirf route ki jagah (sortOrder) badalta hai
export function updateSortOrderById(id: string, sortOrder: number) {
  return AirportRoute.updateOne({ _id: id }, { sortOrder: sortOrder });
}

export function deleteAirportRouteById(id: string) {
  return AirportRoute.findByIdAndDelete(id).lean();
}

export function deleteRoutesByAirportId(airportId: string) {
  return AirportRoute.deleteMany({ airportId: airportId });
}
