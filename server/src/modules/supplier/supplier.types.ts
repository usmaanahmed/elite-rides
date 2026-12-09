// Supplier module ke TypeScript types
import { Types } from "mongoose";

// Form me jo currencies chuni ja sakti hain
export const SUPPLIER_CURRENCIES = ["GBP", "EUR", "USD", "AED", "SAR", "PKR", "INR", "CAD", "AUD", "CHF", "TRY"] as const;

// Distance ki units
export const SUPPLIER_DISTANCE_UNITS = ["Kilometer", "Mile"] as const;

// Registration ka status. Nayi registration hamesha "pending" hoti hai. "blocked" admin block karta hai
export const SUPPLIER_STATUSES = ["pending", "approved", "rejected", "blocked"] as const;

// Form se aane wali values (validation ke baad)
export interface SupplierInput {
  companyName: string;
  vatNumber: string;
  address: string;
  postCode: string;
  city: string;
  country: string;
  managementFullName: string;
  managementPhone: string;
  managementEmail: string;
  accountsFullName: string;
  accountsPhone: string;
  accountsEmail: string;
  reservationsEmail: string;
  password: string;
  emergencyPhone1: string;
  emergencyPhone2: string;
  whatsAppNumber: string;
  currency: string;
  distanceUnit: string;
  timeZone: string;
  acceptPaymentToDriver: boolean;
  areasServed: string;
  fleetInformation: string;
}

// Supplier jaisa database me save hota hai (password ki jagah passwordHash)
export interface SupplierRecord {
  _id: Types.ObjectId;
  companyName: string;
  vatNumber: string;
  address: string;
  postCode: string;
  city: string;
  country: string;
  managementFullName: string;
  managementPhone: string;
  managementEmail: string;
  accountsFullName: string;
  accountsPhone: string;
  accountsEmail: string;
  reservationsEmail: string;
  passwordHash: string;
  emergencyPhone1: string;
  emergencyPhone2: string;
  whatsAppNumber: string;
  currency: string;
  distanceUnit: string;
  timeZone: string;
  acceptPaymentToDriver: boolean;
  areasServed: string;
  fleetInformation: string;
  status: string;
  createdAt: Date;
}

// Supplier jaisa frontend ko bheja jaata hai (password kabhi nahi bheja jaata)
export interface SupplierResponse {
  id: string;
  companyName: string;
  vatNumber: string;
  address: string;
  postCode: string;
  city: string;
  country: string;
  managementFullName: string;
  managementPhone: string;
  managementEmail: string;
  accountsFullName: string;
  accountsPhone: string;
  accountsEmail: string;
  reservationsEmail: string;
  emergencyPhone1: string;
  emergencyPhone2: string;
  whatsAppNumber: string;
  currency: string;
  distanceUnit: string;
  timeZone: string;
  acceptPaymentToDriver: boolean;
  areasServed: string;
  fleetInformation: string;
  status: string;
  createdAt: string;
}
