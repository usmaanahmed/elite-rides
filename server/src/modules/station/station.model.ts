// Station ka database structure (Mongoose schema)
import { model, Schema } from "mongoose";

// Ek vehicle ki is station ke liye price
const stationPriceSchema = new Schema(
  {
    vehicleId: { type: String, required: true },
    price: { type: Number, required: true },
  },
  { _id: false }
);

const stationSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    // Google se chuna hua address
    address: { type: String, required: true, trim: true },
    imageFileNames: { type: [String], default: [] },
    // Har vehicle ki is station par price (jis vehicle ki price nahi, wo is station par offer nahi hoti)
    prices: { type: [stationPriceSchema], default: [] },
  },
  { timestamps: true }
);

export const Station = model("Station", stationSchema);
