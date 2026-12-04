// Event ka database structure (Mongoose schema)
import { model, Schema } from "mongoose";

// Ek vehicle ki is event ke liye price
const eventPriceSchema = new Schema(
  {
    vehicleId: { type: String, required: true },
    price: { type: Number, required: true },
  },
  { _id: false }
);

const eventSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    // Google Maps address of the event (e.g. "Wembley Stadium, London"). Customers are driven to this place
    address: { type: String, trim: true, default: "" },
    description: { type: String, default: "", trim: true },
    // Har vehicle ki is event ke liye fixed price (jis vehicle ki price nahi, wo is event par offer nahi hoti)
    prices: { type: [eventPriceSchema], default: [] },
    imageFileNames: { type: [String], default: [] },
  },
  { timestamps: true }
);

// Naam "EventModel" rakha hai kyun ke "Event" Node ka apna built-in naam hai
export const EventModel = model("Event", eventSchema);
