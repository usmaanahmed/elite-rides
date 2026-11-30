// Terms & Conditions module ke TypeScript types
import { Types } from "mongoose";

// Ek section: heading aur us ka content (rich text HTML)
export interface TermsSectionInput {
  heading: string;
  content: string;
}

// Form se aane wali values (validation ke baad)
export interface TermsInput {
  sections: TermsSectionInput[];
}

// Section jaisa database me save hota hai
export interface TermsSectionRecord extends TermsSectionInput {
  _id: Types.ObjectId;
}

// Terms page jaisa database me save hota hai (ek hi document hota hai)
export interface TermsRecord {
  _id: Types.ObjectId;
  sections: TermsSectionRecord[];
}

// Ek section jaisa frontend ko bheja jaata hai
export interface TermsSectionResponse extends TermsSectionInput {
  id: string;
}

// Poora page jaisa frontend ko bheja jaata hai
export interface TermsResponse {
  sections: TermsSectionResponse[];
}
