// City ka database structure (Mongoose schema)
import { model, Schema } from "mongoose";

const citySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    // Google Maps se chuni hui location. Isi se city ke routes ka pickup shuru hota hai
    address: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    imageFileNames: { type: [String], default: [] },
    // Admin panel me drag karke jo tarteeb lagayi jaye (chhota number pehle dikhta hai)
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const City = model("City", citySchema);
