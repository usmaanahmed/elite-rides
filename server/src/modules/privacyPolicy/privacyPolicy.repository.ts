// Privacy Policy ke database queries (sirf queries, koi business logic nahi)
import { PrivacyPolicy } from "./privacyPolicy.model.js";
import { PrivacyPolicyInput } from "./privacyPolicy.types.js";

// Ek hi privacyPolicy document hai, isliye koi filter nahi
export function findPrivacyPolicy() {
  return PrivacyPolicy.findOne().lean();
}

// Document na ho to bana deta hai, ho to sections badal deta hai
export function savePrivacyPolicy(input: PrivacyPolicyInput) {
  return PrivacyPolicy.findOneAndUpdate({}, { $set: { sections: input.sections } }, { returnDocument: "after", upsert: true }).lean();
}
