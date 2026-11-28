// Airport ka database structure (Mongoose schema)
import { model, Schema } from "mongoose";

// Ek vehicle ki is airport ke liye price
const airportPriceSchema = new Schema(
  {
    vehicleId: { type: String, required: true },
    price: { type: Number, required: true },
  },
  { _id: false }
);

const airportSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    // Google se chuna hua address
    address: { type: String, required: true, trim: true },
    imageFileNames: { type: [String], default: [] },
    // Har vehicle ki is airport par price (jis vehicle ki price nahi, wo is airport par offer nahi hoti)
    prices: { type: [airportPriceSchema], default: [] },
  },
  { timestamps: true }
);

export const Airport = model("Airport", airportSchema);
