// FAQ group ka database structure (Mongoose schema)
// Ek group = heading + icon + uske neeche kai sawal/jawab
import { model, Schema } from "mongoose";

const faqItemSchema = new Schema({
  question: { type: String, required: true, trim: true },
  answer: { type: String, required: true, trim: true },
});

const faqGroupSchema = new Schema(
  {
    heading: { type: String, required: true, trim: true },
    icon: { type: String, required: true, trim: true },
    faqs: { type: [faqItemSchema], default: [] },
  },
  { timestamps: true }
);

export const FaqGroup = model("FaqGroup", faqGroupSchema);
