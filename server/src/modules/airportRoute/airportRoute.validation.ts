// Airport route ke input ko check karne wali Zod rules
import { z } from "zod";

// Form data me prices JSON text ke taur par aati hain, e.g. '[{"vehicleId":"abc","price":60}]'
function readJsonText(value: unknown): unknown {
  if (typeof value !== "string") {
    return value;
  }
  try {
    return JSON.parse(value);
  } catch {
    return "invalid";
  }
}

const priceSchema = z.object({
  vehicleId: z.string().trim().min(1, "Choose a vehicle"),
  price: z.coerce.number().positive("Price must be more than 0").max(100000, "Price is too high"),
});

const routeFields = {
  airportId: z.string().trim().min(1, "Choose an airport"),
  name: z.string().trim().min(2, "Route name must be at least 2 characters").max(100, "Route name must be 100 characters or fewer"),
  description: z.string().trim().max(5000, "Description must be 5000 characters or fewer").default(""),
  address: z.string().trim().min(1, "Enter the route address").max(300, "Address must be 300 characters or fewer"),
  prices: z.preprocess(readJsonText, z.array(priceSchema)).default([]),
};

export const createAirportRouteSchema = z.object(routeFields);

// Edit me purani images ke file names bhi aa sakte hain jo hatani hain ("removedImages[]" field)
export const updateAirportRouteSchema = z.object({
  ...routeFields,
  removedImages: z.array(z.string()).default([]),
});

// Ek airport ki routes ki nayi tarteeb: route ids ki list (pehli id sab se upar)
export const reorderAirportRoutesSchema = z.object({
  airportId: z.string().trim().min(1, "Choose an airport"),
  routeIds: z.array(z.string().trim().min(1)).min(1, "No routes to reorder"),
});
