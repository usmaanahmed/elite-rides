// Port ka database structure (Mongoose schema)
import { model, Schema } from "mongoose";

// Ek vehicle ki is port ke liye price
const portPriceSchema = new Schema(
  {
    vehicleId: { type: String, required: true },
    price: { type: Number, required: true },
  },
  { _id: false }
);

const portSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    // Google se chuna hua address
    address: { type: String, required: true, trim: true },
    imageFileNames: { type: [String], default: [] },
    // Har vehicle ki is port par price (jis vehicle ki price nahi, wo is port par offer nahi hoti)
    prices: { type: [portPriceSchema], default: [] },
  },
  { timestamps: true }
);

export const Port = model("Port", portSchema);
