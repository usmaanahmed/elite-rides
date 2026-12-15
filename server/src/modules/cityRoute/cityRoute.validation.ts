// City route ke input ko check karne wali Zod rules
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
  cityId: z.string().trim().min(1, "Choose a city"),
  name: z.string().trim().min(2, "Route name must be at least 2 characters").max(100, "Route name must be 100 characters or fewer"),
  address: z.string().trim().min(1, "Choose the drop-off location").max(300, "Location must be 300 characters or fewer"),
  prices: z.preprocess(readJsonText, z.array(priceSchema)).default([]),
};

export const createCityRouteSchema = z.object(routeFields);

// Edit me purani images ke file names bhi aa sakte hain jo hatani hain ("removedImages[]" field)
export const updateCityRouteSchema = z.object({
  ...routeFields,
  removedImages: z.array(z.string()).default([]),
});

// Ek city ki routes ki nayi tarteeb: route ids ki list (pehli id sab se upar)
export const reorderCityRoutesSchema = z.object({
  cityId: z.string().trim().min(1, "Choose a city"),
  routeIds: z.array(z.string().trim().min(1)).min(1, "No routes to reorder"),
});
