// Station route ke database queries (sirf queries, koi business logic nahi)
import { StationRoute } from "./stationRoute.model.js";
import { StationRouteInput } from "./stationRoute.types.js";

type StationRouteData = StationRouteInput & { imageFileNames: string[] };

export function findAllStationRoutes() {
  return StationRoute.find().sort({ name: 1 }).lean();
}

export function findRoutesByStationId(stationId: string) {
  return StationRoute.find({ stationId: stationId }).sort({ name: 1 }).lean();
}

export function findStationRouteById(id: string) {
  return StationRoute.findById(id).lean();
}

export function createStationRoute(data: StationRouteData) {
  return StationRoute.create(data);
}

export function updateStationRouteById(id: string, data: StationRouteData) {
  return StationRoute.findByIdAndUpdate(id, data, { returnDocument: "after" }).lean();
}

export function deleteStationRouteById(id: string) {
  return StationRoute.findByIdAndDelete(id).lean();
}

export function deleteRoutesByStationId(stationId: string) {
  return StationRoute.deleteMany({ stationId: stationId });
}
