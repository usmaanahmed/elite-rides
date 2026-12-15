// Station route module ke TypeScript types
import { Types } from "mongoose";

// Ek vehicle ki is route ke liye price, e.g. { vehicleId: "abc", price: 60 }
export interface StationRoutePrice {
  vehicleId: string;
  price: number;
}

// Form se aane wali values (validation ke baad)
export interface StationRouteInput {
  stationId: string;
  name: string;
  description: string;
  address: string;
  prices: StationRoutePrice[];
}

// Ek station ki routes ka ek page, e.g. { items: [...5 routes], total: 15, page: 1, limit: 5, totalPages: 3 }
export interface StationRoutesPageResponse {
  items: StationRouteResponse[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Routes ki nayi tarteeb (drag and drop ke baad)
export interface ReorderStationRoutesInput {
  stationId: string;
  routeIds: string[];
}

// Edit form me purani images me se jo hatani hain, un ke file names
export interface StationRouteUpdateInput extends StationRouteInput {
  removedImages: string[];
}

// Route jaisa database me save hota hai
export interface StationRouteRecord {
  _id: Types.ObjectId;
  stationId: Types.ObjectId;
  name: string;
  description: string;
  address: string;
  // Purani routes me images nahi hoti
  imageFileNames?: string[];
  prices: StationRoutePrice[];
  // Purani routes me nahi hota
  sortOrder?: number;
}

// Ek image jaisi frontend ko bheji jaati hai
export interface StationRouteImageResponse {
  fileName: string;
  // e.g. "/uploads/station-routes/1700000000-123.jpg"
  url: string;
}

// Route jaisa frontend ko bheja jaata hai
export interface StationRouteResponse extends StationRouteInput {
  id: string;
  images: StationRouteImageResponse[];
}
