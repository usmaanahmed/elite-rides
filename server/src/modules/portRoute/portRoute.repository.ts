// Port route ke database queries (sirf queries, koi business logic nahi)
import { PortRoute } from "./portRoute.model.js";
import { PortRouteInput } from "./portRoute.types.js";

type PortRouteData = PortRouteInput & { imageFileNames: string[] };

export function findAllPortRoutes() {
  return PortRoute.find().sort({ name: 1 }).lean();
}

export function findRoutesByPortId(portId: string) {
  return PortRoute.find({ portId: portId }).sort({ name: 1 }).lean();
}

export function findPortRouteById(id: string) {
  return PortRoute.findById(id).lean();
}

export function createPortRoute(data: PortRouteData) {
  return PortRoute.create(data);
}

export function updatePortRouteById(id: string, data: PortRouteData) {
  return PortRoute.findByIdAndUpdate(id, data, { returnDocument: "after" }).lean();
}

export function deletePortRouteById(id: string) {
  return PortRoute.findByIdAndDelete(id).lean();
}

export function deleteRoutesByPortId(portId: string) {
  return PortRoute.deleteMany({ portId: portId });
}
