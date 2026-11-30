// Terms & Conditions page ka database structure (Mongoose schema)
// Ek hi document hota hai, jis me kai sections hain (heading + content)
import { model, Schema } from "mongoose";

const termsSectionSchema = new Schema({
  heading: { type: String, required: true, trim: true },
  content: { type: String, required: true },
});

const termsSchema = new Schema(
  {
    sections: { type: [termsSectionSchema], default: [] },
  },
  { timestamps: true }
);

export const Terms = model("Terms", termsSchema);
