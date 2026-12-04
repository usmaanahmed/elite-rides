// City ke input ko check karne wali Zod rules
import { z } from "zod";

const cityFields = {
  name: z.string().trim().min(2, "City name must be at least 2 characters").max(100, "City name must be 100 characters or fewer"),
  address: z.string().trim().min(1, "Choose the city location").max(300, "Location must be 300 characters or fewer"),
  description: z.string().trim().max(2000, "Description must be 2000 characters or fewer").default(""),
};

export const createCitySchema = z.object(cityFields);

// Edit me purani images ke file names bhi aa sakte hain jo hatani hain ("removedImages[]" field)
export const updateCitySchema = z.object({
  ...cityFields,
  removedImages: z.array(z.string()).default([]),
});
