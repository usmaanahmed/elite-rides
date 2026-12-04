// City route ke input ko check karne wali Zod rules
import { z } from "zod";

const priceSchema = z.object({
  vehicleId: z.string().trim().min(1, "Choose a vehicle"),
  price: z.coerce.number().positive("Price must be more than 0").max(100000, "Price is too high"),
});

// Create aur edit dono me yehi fields hain
export const cityRouteSchema = z.object({
  cityId: z.string().trim().min(1, "Choose a city"),
  name: z.string().trim().min(2, "Route name must be at least 2 characters").max(100, "Route name must be 100 characters or fewer"),
  address: z.string().trim().min(1, "Choose the drop-off location").max(300, "Location must be 300 characters or fewer"),
  prices: z.array(priceSchema).default([]),
});
