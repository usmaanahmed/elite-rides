// Driver ke database queries (sirf queries, koi business logic nahi)
import { Driver } from "./driver.model.js";

// Naya driver upar
export function findAllDrivers() {
  return Driver.find().sort({ createdAt: -1 }).lean();
}

export function findDriverByPhone(phone: string) {
  return Driver.findOne({ phone: phone }).lean();
}

export function createDriver(data: Record<string, unknown>) {
  return Driver.create(data);
}

export function findDriverById(id: string) {
  return Driver.findById(id).lean();
}

// Driver delete karta hai aur delete hua driver wapis deta hai (taake us ki files hatai ja saken)
export function deleteDriverById(id: string) {
  return Driver.findByIdAndDelete(id).lean();
}
