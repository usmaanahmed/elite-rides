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

// Route jaisa database me save hota hai
export interface CityRouteRecord {
  _id: Types.ObjectId;
  cityId: Types.ObjectId;
  name: string;
  address: string;
  prices: CityRoutePrice[];
}

// Route jaisa frontend ko bheja jaata hai
export interface CityRouteResponse extends CityRouteInput {
  id: string;
}
