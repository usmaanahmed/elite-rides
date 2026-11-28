// Port ke database queries (sirf queries, koi business logic nahi)
import { Port } from "./port.model.js";
import { PortInput } from "./port.types.js";

export function findAllPorts() {
  return Port.find().sort({ name: 1 }).lean();
}

export function findPortById(id: string) {
  return Port.findById(id).lean();
}

export function createPort(data: PortInput & { imageFileNames: string[] }) {
  return Port.create(data);
}

export function updatePortById(id: string, data: PortInput & { imageFileNames: string[] }) {
  return Port.findByIdAndUpdate(id, data, { returnDocument: "after" }).lean();
}

export function deletePortById(id: string) {
  return Port.findByIdAndDelete(id).lean();
}
