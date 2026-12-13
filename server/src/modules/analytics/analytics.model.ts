// Page view ka database structure: website par jab bhi koi page khulta hai, ek record banta hai
import { model, Schema } from "mongoose";

const pageViewSchema = new Schema(
  {
    path: { type: String, required: true },
    title: { type: String, default: "" },
    visitorId: { type: String, required: true },
    device: { type: String, required: true },
    // Company ke time zone me din ("2026-12-14"), mahina ("2026-12") aur ghanta (0-23).
    // Pehle se save hain taake "aaj" aur "is mahine" ki queries simple rahen
    day: { type: String, required: true },
    month: { type: String, required: true },
    hour: { type: Number, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// "Aaj" aur "is mahine" wali queries tez chalne ke liye
pageViewSchema.index({ day: 1 });
pageViewSchema.index({ month: 1 });

export const PageView = model("PageView", pageViewSchema);
