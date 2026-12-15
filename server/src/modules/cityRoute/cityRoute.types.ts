// City route module ke TypeScript types
import { Types } from "mongoose";

// Ek vehicle ki is route ke liye price, e.g. { vehicleId: "abc", price: 60 }
export interface CityRoutePrice {
  vehicleId: string;
  price: number;
}

// Form se aane wali values (validation ke baad)
export interface CityRouteInput {
  cityId: string;
  name: string;
  // Drop-off location (Google Maps se chuni hui)
  address: string;
  prices: CityRoutePrice[];
}

// Ek city ki routes ka ek page, e.g. { items: [...5 routes], total: 15, page: 1, limit: 5, totalPages: 3 }
export interface CityRoutesPageResponse {
  items: CityRouteResponse[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Routes ki nayi tarteeb (drag and drop ke baad)
export interface ReorderCityRoutesInput {
  cityId: string;
  routeIds: string[];
}

// Edit form me purani images me se jo hatani hain, un ke file names
export interface CityRouteUpdateInput extends CityRouteInput {
  removedImages: string[];
}

// Route jaisa database me save hota hai
export interface CityRouteRecord {
  _id: Types.ObjectId;
  cityId: Types.ObjectId;
  name: string;
  address: string;
  // Purani routes me images nahi hoti
  imageFileNames?: string[];
  prices: CityRoutePrice[];
  // Purani routes me nahi hota
  sortOrder?: number;
}

// Ek image jaisi frontend ko bheji jaati hai
export interface CityRouteImageResponse {
  fileName: string;
  // e.g. "/uploads/city-routes/1700000000-123.jpg"
  url: string;
}

// Route jaisa frontend ko bheja jaata hai
export interface CityRouteResponse extends CityRouteInput {
  id: string;
  images: CityRouteImageResponse[];
}
