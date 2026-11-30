// Privacy Policy module ke TypeScript types
import { Types } from "mongoose";

// Ek section: heading aur us ka content (rich text HTML)
export interface PrivacyPolicySectionInput {
  heading: string;
  content: string;
}

// Form se aane wali values (validation ke baad)
export interface PrivacyPolicyInput {
  sections: PrivacyPolicySectionInput[];
}

// Section jaisa database me save hota hai
export interface PrivacyPolicySectionRecord extends PrivacyPolicySectionInput {
  _id: Types.ObjectId;
}

// PrivacyPolicy page jaisa database me save hota hai (ek hi document hota hai)
export interface PrivacyPolicyRecord {
  _id: Types.ObjectId;
  sections: PrivacyPolicySectionRecord[];
}

// Ek section jaisa frontend ko bheja jaata hai
export interface PrivacyPolicySectionResponse extends PrivacyPolicySectionInput {
  id: string;
}

// Poora page jaisa frontend ko bheja jaata hai
export interface PrivacyPolicyResponse {
  sections: PrivacyPolicySectionResponse[];
}
