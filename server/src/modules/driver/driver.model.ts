// Driver ka database structure (Mongoose schema)
import { model, Schema } from "mongoose";
import { DRIVER_STATUSES } from "./driver.types.js";

// Documents ke file names (files private folder me hain)
const documentsSchema = new Schema(
  {
    licenceFront: { type: String, required: true },
    licenceBack: { type: String, required: true },
    v5cLogbook: { type: String, required: true },
    motCertificate: { type: String, required: true },
    driverPcoLicence: { type: String, required: true },
    vehiclePcoLicence: { type: String, required: true },
    pcoDriverBadge: { type: String, required: true },
  },
  { _id: false }
);

const driverSchema = new Schema(
  {
    // Step 1: personal details
    fullName: { type: String, required: true, trim: true },
    // Ek phone number se sirf ek application
    phone: { type: String, required: true, trim: true, unique: true },
    // PIN hamesha hash karke save hota hai, asli PIN kahin save nahi hota
    pinHash: { type: String, required: true },
    email: { type: String, default: "", trim: true, lowercase: true },
    city: { type: String, required: true, trim: true },
    preferredLanguage: { type: String, required: true, trim: true },
    languages: { type: [String], default: [] },
    areaName: { type: String, required: true, trim: true },
    postcode: { type: String, required: true, trim: true, uppercase: true },
    address: { type: String, required: true, trim: true },

    // Step 2: driving information (vehicle type standard list ya Vehicles page se)
    vehicleTypeName: { type: String, required: true, trim: true },
    vehicleMakeModel: { type: String, required: true, trim: true },
    vehicleColour: { type: String, required: true, trim: true },
    vehicleYear: { type: String, required: true, trim: true },
    registrationNumber: { type: String, required: true, trim: true, uppercase: true },
    licenceNumber: { type: String, required: true, trim: true, uppercase: true },

    // Step 3: documents
    documents: { type: documentsSchema, required: true },

    status: { type: String, enum: DRIVER_STATUSES, default: "pending" },
  },
  { timestamps: true }
);

export const Driver = model("Driver", driverSchema);
