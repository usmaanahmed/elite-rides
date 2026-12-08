// Supplier ke database queries (sirf queries, koi business logic nahi)
import { Supplier } from "./supplier.model.js";

// Naya supplier upar
export function findAllSuppliers() {
  return Supplier.find().sort({ createdAt: -1 }).lean();
}

export function findSupplierByReservationsEmail(email: string) {
  return Supplier.findOne({ reservationsEmail: email.toLowerCase() }).lean();
}

export function createSupplier(data: Record<string, unknown>) {
  return Supplier.create(data);
}
