// City module ke TypeScript types
import { Types } from "mongoose";

// Form se aane wali values (validation ke baad)
export interface CityInput {
  name: string;
  // Google Maps se chuni hui location
  address: string;
  description: string;
}

// Edit form me purani images me se jo hatani hain, un ke file names
export interface CityUpdateInput extends CityInput {
  removedImages: string[];
}

// City jaisi database me save hoti hai
export interface CityRecord extends CityInput {
  _id: Types.ObjectId;
  // Sirf file ke naam, e.g. ["1700000000-123.jpg"]
  imageFileNames: string[];
}

// Ek image jaisi frontend ko bheji jaati hai
export interface CityImageResponse {
  fileName: string;
  // e.g. "/uploads/cities/1700000000-123.jpg"
  url: string;
}

// City jaisi frontend ko bheji jaati hai
export interface CityResponse extends CityInput {
  id: string;
  images: CityImageResponse[];
}
