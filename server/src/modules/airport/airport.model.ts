// Airport ka database structure (Mongoose schema). Address, description aur prices ab routes me hain
import { model, Schema } from "mongoose";

const airportSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    imageFileNames: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const Airport = model("Airport", airportSchema);
