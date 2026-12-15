// Port ke input ko check karne wali Zod rules
import { z } from "zod";

const portFields = {
  name: z.string().trim().min(2, "Port name must be at least 2 characters").max(100, "Port name must be 100 characters or fewer"),
  // Optional: empty means the pickup is not limited to an area
  address: z.string().trim().max(200, "Address must be 200 characters or fewer").default(""),
};

export const createPortSchema = z.object(portFields);

// Drag karke nayi tarteeb: ports ki ids, pehli id sab se upar
export const reorderPortsSchema = z.object({
  portIds: z.array(z.string()).min(1, "Send the port ids in the new order"),
});

// Edit me purani images ke file names bhi aa sakte hain jo hatani hain ("removedImages[]" field)
export const updatePortSchema = z.object({
  ...portFields,
  removedImages: z.array(z.string()).default([]),
});
