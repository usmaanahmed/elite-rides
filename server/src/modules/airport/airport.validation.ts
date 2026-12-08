// Airport ke input ko check karne wali Zod rules
import { z } from "zod";

const airportFields = {
  name: z.string().trim().min(2, "Airport name must be at least 2 characters").max(100, "Airport name must be 100 characters or fewer"),
  // Optional: empty means the pickup is not limited to an area
  address: z.string().trim().max(200, "Address must be 200 characters or fewer").default(""),
};

export const createAirportSchema = z.object(airportFields);

// Drag karke nayi tarteeb: airports ki ids, pehli id sab se upar
export const reorderAirportsSchema = z.object({
  airportIds: z.array(z.string()).min(1, "Send the airport ids in the new order"),
});

// Edit me purani images ke file names bhi aa sakte hain jo hatani hain ("removedImages[]" field)
export const updateAirportSchema = z.object({
  ...airportFields,
  removedImages: z.array(z.string()).default([]),
});
