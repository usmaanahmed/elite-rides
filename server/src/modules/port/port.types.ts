// Port module ke TypeScript types
import { Types } from "mongoose";

// Form se aane wali values (validation ke baad)
export interface PortInput {
  name: string;
  address: string;
}

// Edit form me purani images me se jo hatani hain, un ke file names
export interface PortUpdateInput extends PortInput {
  removedImages: string[];
}

// Port jaisa database me save hota hai
export interface PortRecord extends PortInput {
  _id: Types.ObjectId;
  // Sirf file ke naam, e.g. ["1700000000-123.jpg"]
  imageFileNames: string[];
}

// Ek image jaisi frontend ko bheji jaati hai
export interface PortImageResponse {
  fileName: string;
  // e.g. "/uploads/ports/1700000000-123.jpg"
  url: string;
}

// Port jaisa frontend ko bheja jaata hai
export interface PortResponse extends PortInput {
  id: string;
  images: PortImageResponse[];
}
