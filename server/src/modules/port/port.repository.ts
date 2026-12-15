// Port ke database queries (sirf queries, koi business logic nahi)
import { Port } from "./port.model.js";
import { PortInput } from "./port.types.js";

// Admin ki lagayi hui tarteeb se (sortOrder), barabar hone par naam se
export function findAllPorts() {
  return Port.find().sort({ sortOrder: 1, name: 1 }).lean();
}

// Sab se bada sortOrder (nayi port sab se aakhir me lagane ke liye). Koi port na ho to 0
export async function findHighestSortOrder(): Promise<number> {
  const lastPort = await Port.findOne().sort({ sortOrder: -1 }).lean();
  if (lastPort && lastPort.sortOrder) {
    return lastPort.sortOrder;
  }
  return 0;
}

// Ports ki nayi tarteeb save karta hai: list me jo pehli id hai us ka sortOrder 1, doosri ka 2, ...
export async function savePortOrder(portIds: string[]): Promise<void> {
  const updates = portIds.map((portId, index) => ({
    updateOne: { filter: { _id: portId }, update: { sortOrder: index + 1 } },
  }));
  await Port.bulkWrite(updates);
}

export function findPortById(id: string) {
  return Port.findById(id).lean();
}

export function createPort(data: PortInput & { imageFileNames: string[]; sortOrder: number }) {
  return Port.create(data);
}

export function updatePortById(id: string, data: PortInput & { imageFileNames: string[] }) {
  return Port.findByIdAndUpdate(id, data, { returnDocument: "after" }).lean();
}

export function deletePortById(id: string) {
  return Port.findByIdAndDelete(id).lean();
}
