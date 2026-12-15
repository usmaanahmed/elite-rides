// Station route ke database queries (sirf queries, koi business logic nahi)
import { StationRoute } from "./stationRoute.model.js";
import { StationRouteInput } from "./stationRoute.types.js";

type StationRouteData = StationRouteInput & { imageFileNames: string[] };
type NewStationRouteData = StationRouteData & { sortOrder: number };

// Routes admin ki chuni hui tarteeb (sortOrder) me, barabar hon to naam se
export function findAllStationRoutes() {
  return StationRoute.find().sort({ sortOrder: 1, name: 1 }).lean();
}

export function findRoutesByStationId(stationId: string) {
  return StationRoute.find({ stationId: stationId }).sort({ sortOrder: 1, name: 1 }).lean();
}

// Ek station ki routes ka ek page (skip = kitni routes chhodni hain, limit = kitni leni hain)
export function findRoutesPageByStationId(stationId: string, skip: number, limit: number) {
  return StationRoute.find({ stationId: stationId }).sort({ sortOrder: 1, name: 1 }).skip(skip).limit(limit).lean();
}

// Ek station ki kul routes
export function countRoutesByStationId(stationId: string) {
  return StationRoute.countDocuments({ stationId: stationId });
}

export function findStationRouteById(id: string) {
  return StationRoute.findById(id).lean();
}

// Station ki sab se aakhri route (sab se bada sortOrder), na ho to null
export function findLastRouteOfStation(stationId: string) {
  return StationRoute.findOne({ stationId: stationId }).sort({ sortOrder: -1 }).lean();
}

export function createStationRoute(data: NewStationRouteData) {
  return StationRoute.create(data);
}

export function updateStationRouteById(id: string, data: StationRouteData) {
  return StationRoute.findByIdAndUpdate(id, data, { returnDocument: "after" }).lean();
}

// Sirf route ki jagah (sortOrder) badalta hai
export function updateSortOrderById(id: string, sortOrder: number) {
  return StationRoute.updateOne({ _id: id }, { sortOrder: sortOrder });
}

export function deleteStationRouteById(id: string) {
  return StationRoute.findByIdAndDelete(id).lean();
}

export function deleteRoutesByStationId(stationId: string) {
  return StationRoute.deleteMany({ stationId: stationId });
}
