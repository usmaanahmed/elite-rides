// Airport route module ke TypeScript types
import { Types } from "mongoose";

// Ek vehicle ki is route ke liye price, e.g. { vehicleId: "abc", price: 60 }
export interface AirportRoutePrice {
  vehicleId: string;
  price: number;
}

// Form se aane wali values (validation ke baad)
export interface AirportRouteInput {
  airportId: string;
  name: string;
  description: string;
  address: string;
  prices: AirportRoutePrice[];
}

// Ek airport ki routes ka ek page, e.g. { items: [...5 routes], total: 15, page: 1, limit: 5, totalPages: 3 }
export interface AirportRoutesPageResponse {
  items: AirportRouteResponse[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Routes ki nayi tarteeb (drag and drop ke baad)
export interface ReorderAirportRoutesInput {
  airportId: string;
  routeIds: string[];
}

// Edit form me purani images me se jo hatani hain, un ke file names
export interface AirportRouteUpdateInput extends AirportRouteInput {
  removedImages: string[];
}

// Route jaisa database me save hota hai
export interface AirportRouteRecord {
  _id: Types.ObjectId;
  airportId: Types.ObjectId;
  name: string;
  description: string;
  address: string;
  // Purani routes me images nahi hoti
  imageFileNames?: string[];
  prices: AirportRoutePrice[];
  // Purani routes me nahi hota
  sortOrder?: number;
}

// Ek image jaisi frontend ko bheji jaati hai
export interface AirportRouteImageResponse {
  fileName: string;
  // e.g. "/uploads/airport-routes/1700000000-123.jpg"
  url: string;
}

// Route jaisa frontend ko bheja jaata hai
export interface AirportRouteResponse extends AirportRouteInput {
  id: string;
  images: AirportRouteImageResponse[];
}
