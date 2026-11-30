// Privacy Policy page ka database structure (Mongoose schema)
// Ek hi document hota hai, jis me kai sections hain (heading + content)
import { model, Schema } from "mongoose";

const privacyPolicySectionSchema = new Schema({
  heading: { type: String, required: true, trim: true },
  content: { type: String, required: true },
});

const privacyPolicySchema = new Schema(
  {
    sections: { type: [privacyPolicySectionSchema], default: [] },
  },
  { timestamps: true }
);

export const PrivacyPolicy = model("PrivacyPolicy", privacyPolicySchema);
