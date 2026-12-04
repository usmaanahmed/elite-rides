// Station ke input ko check karne wali Zod rules
import { z } from "zod";

const stationFields = {
  name: z.string().trim().min(2, "Station name must be at least 2 characters").max(100, "Station name must be 100 characters or fewer"),
  // Optional: empty means the pickup is not limited to an area
  address: z.string().trim().max(200, "Address must be 200 characters or fewer").default(""),
};

export const createStationSchema = z.object(stationFields);

// Edit me purani images ke file names bhi aa sakte hain jo hatani hain ("removedImages[]" field)
export const updateStationSchema = z.object({
  ...stationFields,
  removedImages: z.array(z.string()).default([]),
});
