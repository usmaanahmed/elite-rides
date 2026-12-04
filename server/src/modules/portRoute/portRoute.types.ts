// Port route module ke TypeScript types
import { Types } from "mongoose";

// Ek vehicle ki is route ke liye price, e.g. { vehicleId: "abc", price: 60 }
export interface PortRoutePrice {
  vehicleId: string;
  price: number;
}

// Form se aane wali values (validation ke baad)
export interface PortRouteInput {
  portId: string;
  name: string;
  description: string;
  address: string;
  prices: PortRoutePrice[];
}

// Edit form me purani images me se jo hatani hain, un ke file names
export interface PortRouteUpdateInput extends PortRouteInput {
  removedImages: string[];
}

// Route jaisa database me save hota hai
export interface PortRouteRecord {
  _id: Types.ObjectId;
  portId: Types.ObjectId;
  name: string;
  description: string;
  address: string;
  // Purani routes me images nahi hoti
  imageFileNames?: string[];
  prices: PortRoutePrice[];
}

// Ek image jaisi frontend ko bheji jaati hai
export interface PortRouteImageResponse {
  fileName: string;
  // e.g. "/uploads/port-routes/1700000000-123.jpg"
  url: string;
}

// Route jaisa frontend ko bheja jaata hai
export interface PortRouteResponse extends PortRouteInput {
  id: string;
  images: PortRouteImageResponse[];
}
