// Driver module ke TypeScript types
import { Types } from "mongoose";

// Website ke form me jo languages chuni ja sakti hain
export const DRIVER_LANGUAGES = [
  "English",
  "Spanish",
  "French",
  "German",
  "Arabic",
  "Chinese",
  "Portuguese",
  "Russian",
  "Italian",
  "Japanese",
  "Turkish",
  "Other",
] as const;

// Form me jo airports chune ja sakte hain
export const DRIVER_AIRPORTS = [
  "Heathrow Airport",
  "Gatwick Airport",
  "Stansted Airport",
  "Luton Airport",
  "City Airport",
  "Southend Airport",
] as const;

// Application ka status. Nayi application hamesha "pending" hoti hai
export const DRIVER_STATUSES = ["pending", "approved", "rejected"] as const;

// Cab booking ki standard vehicle types (Vehicles page me add ki hui types bhi chuni ja sakti hain)
export const DRIVER_VEHICLE_TYPES = [
  "Saloon",
  "Estate",
  "MPV",
  "MPV 5 Seater",
  "MPV 6 Seater",
  "MPV 7 Seater",
  "MPV 8 Seater",
  "Executive Saloon",
  "Executive MPV",
  "First Class / Luxury",
  "Electric Saloon",
  "Hybrid Saloon",
  "Wheelchair Accessible",
  "Black Cab",
  "Minibus (9-16 Seater)",
  "Minibus (17+ Seater)",
  "Coach",
];

// Driver ke 7 documents (form ki file fields ke naam bhi yahi hain)
export const DRIVER_DOCUMENT_KEYS = [
  "licenceFront",
  "licenceBack",
  "v5cLogbook",
  "motCertificate",
  "driverPcoLicence",
  "vehiclePcoLicence",
  "pcoDriverBadge",
] as const;

// Har document ka naam jaisa disk par save hua, e.g. { licenceFront: "17000-123.jpg", ... }
export type DriverDocumentFiles = Record<string, string>;

// Form se aane wali values (validation ke baad)
export interface DriverInput {
  // Step 1: personal details
  fullName: string;
  phone: string;
  pin: string;
  confirmPin: string;
  email: string;
  city: string;
  preferredLanguage: string;
  languages: string[];
  airports: string[];
  // Step 2: driving information
  vehicleType: string;
  vehicleMakeModel: string;
  vehicleColour: string;
  vehicleYear: string;
  registrationNumber: string;
}

// Driver jaisa database me save hota hai (pin ki jagah pinHash)
export interface DriverRecord {
  _id: Types.ObjectId;
  fullName: string;
  phone: string;
  pinHash: string;
  email: string;
  city: string;
  preferredLanguage: string;
  languages: string[];
  airports: string[];
  vehicleTypeName: string;
  vehicleMakeModel: string;
  vehicleColour: string;
  vehicleYear: string;
  registrationNumber: string;
  documents: DriverDocumentFiles;
  status: string;
  createdAt: Date;
}

// Driver jaisa frontend ko bheja jaata hai (pin kabhi nahi bheja jaata)
export interface DriverResponse {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  city: string;
  preferredLanguage: string;
  languages: string[];
  airports: string[];
  vehicleTypeName: string;
  vehicleMakeModel: string;
  vehicleColour: string;
  vehicleYear: string;
  registrationNumber: string;
  // Jo documents upload hue hain un ke keys (file ka link nahi, file admin ke login ke saath hi khulti hai)
  uploadedDocuments: string[];
  status: string;
  createdAt: string;
}
