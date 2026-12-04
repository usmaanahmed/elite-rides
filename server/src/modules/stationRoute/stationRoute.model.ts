// Station route ka database structure (Mongoose schema)
import { model, Schema } from "mongoose";

// Ek vehicle ki is route ke liye price
const routePriceSchema = new Schema(
  {
    vehicleId: { type: String, required: true },
    price: { type: Number, required: true },
  },
  { _id: false }
);

const stationRouteSchema = new Schema(
  {
    // Yeh route kis station ka hai
    stationId: { type: Schema.Types.ObjectId, ref: "Station", required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    // Google se chuna hua address
    address: { type: String, required: true, trim: true },
    imageFileNames: { type: [String], default: [] },
    // Har vehicle ki is route par price (jis vehicle ki price nahi, wo is route par offer nahi hoti)
    prices: { type: [routePriceSchema], default: [] },
  },
  { timestamps: true }
);

export const StationRoute = model("StationRoute", stationRouteSchema);
