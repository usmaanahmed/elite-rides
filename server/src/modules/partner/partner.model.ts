// Partner ka database structure (Mongoose schema)
import { model, Schema } from "mongoose";

const partnerSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    logoFileName: { type: String, required: true },
  },
  { timestamps: true }
);

export const PartnerModel = model("Partner", partnerSchema);
