// Airport route ke database queries (sirf queries, koi business logic nahi)
import { AirportRoute } from "./airportRoute.model.js";
import { AirportRouteInput } from "./airportRoute.types.js";

type AirportRouteData = AirportRouteInput & { imageFileNames: string[] };

export function findAllAirportRoutes() {
  return AirportRoute.find().sort({ name: 1 }).lean();
}

export function findRoutesByAirportId(airportId: string) {
  return AirportRoute.find({ airportId: airportId }).sort({ name: 1 }).lean();
}

export function findAirportRouteById(id: string) {
  return AirportRoute.findById(id).lean();
}

export function createAirportRoute(data: AirportRouteData) {
  return AirportRoute.create(data);
}

export function updateAirportRouteById(id: string, data: AirportRouteData) {
  return AirportRoute.findByIdAndUpdate(id, data, { returnDocument: "after" }).lean();
}

export function deleteAirportRouteById(id: string) {
  return AirportRoute.findByIdAndDelete(id).lean();
}

export function deleteRoutesByAirportId(airportId: string) {
  return AirportRoute.deleteMany({ airportId: airportId });
}
