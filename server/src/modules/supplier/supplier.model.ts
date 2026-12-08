// Supplier ka database structure (Mongoose schema)
import { model, Schema } from "mongoose";
import { SUPPLIER_STATUSES } from "./supplier.types.js";

const supplierSchema = new Schema(
  {
    // Company details
    companyName: { type: String, required: true, trim: true },
    vatNumber: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    postCode: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },

    // Management contact
    managementFullName: { type: String, required: true, trim: true },
    managementPhone: { type: String, required: true, trim: true },
    managementEmail: { type: String, required: true, trim: true, lowercase: true },

    // Accounts / Finance contact
    accountsFullName: { type: String, required: true, trim: true },
    accountsPhone: { type: String, required: true, trim: true },
    accountsEmail: { type: String, required: true, trim: true, lowercase: true },

    // Login: reservations email hi username hai. Ek email se sirf ek supplier
    reservationsEmail: { type: String, required: true, trim: true, lowercase: true, unique: true },
    // Password hamesha hash karke save hota hai, asli password kahin save nahi hota
    passwordHash: { type: String, required: true },

    emergencyPhone1: { type: String, required: true, trim: true },
    emergencyPhone2: { type: String, default: "", trim: true },
    whatsAppNumber: { type: String, default: "", trim: true },

    // Settings
    currency: { type: String, required: true, trim: true },
    distanceUnit: { type: String, required: true, trim: true },
    timeZone: { type: String, required: true, trim: true },
    acceptPaymentToDriver: { type: Boolean, default: true },

    areasServed: { type: String, required: true, trim: true },
    fleetInformation: { type: String, default: "", trim: true },

    status: { type: String, enum: SUPPLIER_STATUSES, default: "pending" },
  },
  { timestamps: true }
);

export const Supplier = model("Supplier", supplierSchema);
