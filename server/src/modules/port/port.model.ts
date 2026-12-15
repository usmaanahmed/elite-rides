// Port ka database structure (Mongoose schema). Address, description aur prices ab routes me hain
import { model, Schema } from "mongoose";

const portSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    // Google Maps address of the port (e.g. "Southampton Port, UK"). Pickup suggestions stay inside this area
    address: { type: String, trim: true, default: "" },
    imageFileNames: { type: [String], default: [] },
    // Admin panel me drag karke jo tarteeb lagayi jaye (chhota number pehle dikhta hai)
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Port = model("Port", portSchema);
