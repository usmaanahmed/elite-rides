// Port route ke database queries (sirf queries, koi business logic nahi)
import { PortRoute } from "./portRoute.model.js";
import { PortRouteInput } from "./portRoute.types.js";

type PortRouteData = PortRouteInput & { imageFileNames: string[] };
type NewPortRouteData = PortRouteData & { sortOrder: number };

// Routes admin ki chuni hui tarteeb (sortOrder) me, barabar hon to naam se
export function findAllPortRoutes() {
  return PortRoute.find().sort({ sortOrder: 1, name: 1 }).lean();
}

export function findRoutesByPortId(portId: string) {
  return PortRoute.find({ portId: portId }).sort({ sortOrder: 1, name: 1 }).lean();
}

// Ek port ki routes ka ek page (skip = kitni routes chhodni hain, limit = kitni leni hain)
export function findRoutesPageByPortId(portId: string, skip: number, limit: number) {
  return PortRoute.find({ portId: portId }).sort({ sortOrder: 1, name: 1 }).skip(skip).limit(limit).lean();
}

// Ek port ki kul routes
export function countRoutesByPortId(portId: string) {
  return PortRoute.countDocuments({ portId: portId });
}

export function findPortRouteById(id: string) {
  return PortRoute.findById(id).lean();
}

// Port ki sab se aakhri route (sab se bada sortOrder), na ho to null
export function findLastRouteOfPort(portId: string) {
  return PortRoute.findOne({ portId: portId }).sort({ sortOrder: -1 }).lean();
}

export function createPortRoute(data: NewPortRouteData) {
  return PortRoute.create(data);
}

export function updatePortRouteById(id: string, data: PortRouteData) {
  return PortRoute.findByIdAndUpdate(id, data, { returnDocument: "after" }).lean();
}

// Sirf route ki jagah (sortOrder) badalta hai
export function updateSortOrderById(id: string, sortOrder: number) {
  return PortRoute.updateOne({ _id: id }, { sortOrder: sortOrder });
}

export function deletePortRouteById(id: string) {
  return PortRoute.findByIdAndDelete(id).lean();
}

export function deleteRoutesByPortId(portId: string) {
  return PortRoute.deleteMany({ portId: portId });
}
