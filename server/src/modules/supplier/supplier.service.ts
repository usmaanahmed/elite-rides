// Supplier ki business logic
import bcrypt from "bcryptjs";
import { isValidObjectId } from "mongoose";
import { AppError } from "../../utils/AppError.js";
import {
  createSupplier,
  deleteSupplierById,
  findAllSuppliers,
  findSupplierByReservationsEmail,
  updateSupplierStatusById,
} from "./supplier.repository.js";
import { SupplierInput, SupplierRecord, SupplierResponse } from "./supplier.types.js";

const SALT_ROUNDS = 10;

// Database wale supplier ko frontend ke format me badalta hai (passwordHash nahi bheja jata)
function toSupplierResponse(supplier: SupplierRecord): SupplierResponse {
  return {
    id: supplier._id.toString(),
    companyName: supplier.companyName,
    vatNumber: supplier.vatNumber,
    address: supplier.address,
    postCode: supplier.postCode,
    city: supplier.city,
    country: supplier.country,
    managementFullName: supplier.managementFullName,
    managementPhone: supplier.managementPhone,
    managementEmail: supplier.managementEmail,
    accountsFullName: supplier.accountsFullName,
    accountsPhone: supplier.accountsPhone,
    accountsEmail: supplier.accountsEmail,
    reservationsEmail: supplier.reservationsEmail,
    emergencyPhone1: supplier.emergencyPhone1,
    emergencyPhone2: supplier.emergencyPhone2,
    whatsAppNumber: supplier.whatsAppNumber,
    currency: supplier.currency,
    distanceUnit: supplier.distanceUnit,
    timeZone: supplier.timeZone,
    acceptPaymentToDriver: supplier.acceptPaymentToDriver,
    areasServed: supplier.areasServed,
    fleetInformation: supplier.fleetInformation,
    status: supplier.status,
    createdAt: supplier.createdAt.toISOString(),
  };
}

export async function getAllSuppliers(): Promise<SupplierResponse[]> {
  const suppliers = await findAllSuppliers();
  return suppliers.map((supplier) => toSupplierResponse(supplier as unknown as SupplierRecord));
}

// Supplier ka status badalta hai (block karna ya unblock karna)
export async function updateSupplierStatus(id: string, status: string): Promise<SupplierResponse> {
  if (!isValidObjectId(id)) {
    throw new AppError("Supplier not found", 404);
  }

  const supplier = await updateSupplierStatusById(id, status);
  if (!supplier) {
    throw new AppError("Supplier not found", 404);
  }
  return toSupplierResponse(supplier as unknown as SupplierRecord);
}

// Supplier ko hamesha ke liye delete karta hai
export async function deleteSupplier(id: string): Promise<void> {
  if (!isValidObjectId(id)) {
    throw new AppError("Supplier not found", 404);
  }

  const deletedSupplier = await deleteSupplierById(id);
  if (!deletedSupplier) {
    throw new AppError("Supplier not found", 404);
  }
}

// Website se aayi nayi supplier registration save karta hai
export async function createSupplierRegistration(input: SupplierInput): Promise<SupplierResponse> {
  const existingSupplier = await findSupplierByReservationsEmail(input.reservationsEmail);
  if (existingSupplier) {
    throw new AppError("A supplier with this reservations email already exists", 409);
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  const supplier = await createSupplier({
    companyName: input.companyName,
    vatNumber: input.vatNumber,
    address: input.address,
    postCode: input.postCode,
    city: input.city,
    country: input.country,
    managementFullName: input.managementFullName,
    managementPhone: input.managementPhone,
    managementEmail: input.managementEmail,
    accountsFullName: input.accountsFullName,
    accountsPhone: input.accountsPhone,
    accountsEmail: input.accountsEmail,
    reservationsEmail: input.reservationsEmail,
    passwordHash: passwordHash,
    emergencyPhone1: input.emergencyPhone1,
    emergencyPhone2: input.emergencyPhone2,
    whatsAppNumber: input.whatsAppNumber,
    currency: input.currency,
    distanceUnit: input.distanceUnit,
    timeZone: input.timeZone,
    acceptPaymentToDriver: input.acceptPaymentToDriver,
    areasServed: input.areasServed,
    fleetInformation: input.fleetInformation,
  });
  return toSupplierResponse(supplier.toObject() as unknown as SupplierRecord);
}
