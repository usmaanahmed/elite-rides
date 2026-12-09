// Supplier ke database queries (sirf queries, koi business logic nahi)
import { Supplier } from "./supplier.model.js";

// Naya supplier upar
export function findAllSuppliers() {
  return Supplier.find().sort({ createdAt: -1 }).lean();
}

export function findSupplierByReservationsEmail(email: string) {
  return Supplier.findOne({ reservationsEmail: email.toLowerCase() }).lean();
}

// Supplier ka status badalta hai aur naya supplier wapis deta hai (nahi mila to null)
export function updateSupplierStatusById(id: string, status: string) {
  return Supplier.findByIdAndUpdate(id, { status: status }, { new: true }).lean();
}

// Supplier delete karta hai (nahi mila to null)
export function deleteSupplierById(id: string) {
  return Supplier.findByIdAndDelete(id).lean();
}

export function createSupplier(data: Record<string, unknown>) {
  return Supplier.create(data);
}
