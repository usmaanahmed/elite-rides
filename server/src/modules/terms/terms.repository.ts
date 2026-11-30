// Terms & Conditions ke database queries (sirf queries, koi business logic nahi)
import { Terms } from "./terms.model.js";
import { TermsInput } from "./terms.types.js";

// Ek hi terms document hai, isliye koi filter nahi
export function findTerms() {
  return Terms.findOne().lean();
}

// Document na ho to bana deta hai, ho to sections badal deta hai
export function saveTerms(input: TermsInput) {
  return Terms.findOneAndUpdate({}, { $set: { sections: input.sections } }, { returnDocument: "after", upsert: true }).lean();
}
