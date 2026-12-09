// Partner module ke TypeScript types
import { Types } from "mongoose";

// Form se aane wali values (validation ke baad)
export interface PartnerInput {
  name: string;
}

// Partner jaisa database me save hota hai
export interface PartnerRecord extends PartnerInput {
  _id: Types.ObjectId;
  // Sirf file ka naam, e.g. "1700000000-123.png"
  logoFileName: string;
}

// Partner jaisa frontend ko bheja jaata hai
export interface PartnerResponse extends PartnerInput {
  id: string;
  // e.g. "/uploads/partners/1700000000-123.png"
  logoUrl: string;
}
