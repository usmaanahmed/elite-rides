// Supplier form ke input ko check karne wali Zod rules
import { z } from "zod";
import { SUPPLIER_CURRENCIES, SUPPLIER_DISTANCE_UNITS, SUPPLIER_STATUSES } from "./supplier.types.js";

// Admin supplier ka status badalta hai (e.g. block / unblock)
export const updateSupplierStatusSchema = z.object({
  status: z.enum(SUPPLIER_STATUSES, { message: "Select a valid status" }),
});

const phoneRule = z.string().trim().regex(/^\+?[0-9 ]{8,15}$/, "Enter a valid phone number");
// Optional phone: khali chhod sakte hain
const optionalPhoneRule = z.string().trim().regex(/^(\+?[0-9 ]{8,15})?$/, "Enter a valid phone number");

export const supplierSchema = z.object({
  companyName: z.string().trim().min(2, "Enter the company name").max(150, "Company name must be 150 characters or fewer"),
  vatNumber: z.string().trim().min(2, "Enter the VAT number").max(30, "VAT number must be 30 characters or fewer"),
  address: z.string().trim().min(2, "Enter the address").max(250, "Address must be 250 characters or fewer"),
  postCode: z.string().trim().min(2, "Enter the post code").max(15, "Post code must be 15 characters or fewer"),
  city: z.string().trim().min(2, "Enter the city").max(100, "City must be 100 characters or fewer"),
  country: z.string().trim().min(1, "Select the country").max(100, "Country must be 100 characters or fewer"),

  managementFullName: z.string().trim().min(2, "Enter the management full name").max(100, "Name must be 100 characters or fewer"),
  managementPhone: phoneRule,
  managementEmail: z.email("Enter a valid management email"),

  accountsFullName: z.string().trim().min(2, "Enter the accounts full name").max(100, "Name must be 100 characters or fewer"),
  accountsPhone: phoneRule,
  accountsEmail: z.email("Enter a valid accounts email"),

  reservationsEmail: z.email("Enter a valid reservations email"),
  password: z.string().min(8, "Password must be at least 8 characters").max(100, "Password must be 100 characters or fewer"),

  emergencyPhone1: phoneRule,
  emergencyPhone2: optionalPhoneRule,
  whatsAppNumber: optionalPhoneRule,

  currency: z.enum(SUPPLIER_CURRENCIES, { message: "Select a currency" }),
  distanceUnit: z.enum(SUPPLIER_DISTANCE_UNITS, { message: "Select the units of distance" }),
  timeZone: z.string().trim().min(1, "Select a time zone").max(100, "Time zone must be 100 characters or fewer"),
  acceptPaymentToDriver: z.boolean(),

  areasServed: z.string().trim().min(2, "Enter the areas you serve").max(1000, "Areas served must be 1000 characters or fewer"),
  fleetInformation: z.string().trim().max(2000, "Fleet information must be 2000 characters or fewer"),
});
