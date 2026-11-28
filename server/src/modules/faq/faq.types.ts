// FAQ module ke TypeScript types
import { Types } from "mongoose";

// Icon ke allowed naam (admin aur website dono isi list se icon dikhate hain)
export const FAQ_ICON_NAMES = [
  "help",
  "booking",
  "payment",
  "car",
  "airport",
  "tour",
  "location",
  "luggage",
  "safety",
  "time",
  "passengers",
  "children",
  "contact",
  "documents",
  "star",
] as const;

// Ek sawal aur uska jawab
export interface FaqItemInput {
  question: string;
  answer: string;
}

// Form se aane wali values (validation ke baad): ek heading + icon aur uske neeche kai FAQs
export interface FaqGroupInput {
  heading: string;
  icon: string;
  faqs: FaqItemInput[];
}

// Ek FAQ jaisi database me save hoti hai
export interface FaqItemRecord extends FaqItemInput {
  _id: Types.ObjectId;
}

// Group jaisa database me save hota hai
export interface FaqGroupRecord {
  _id: Types.ObjectId;
  heading: string;
  icon: string;
  faqs: FaqItemRecord[];
}

// Ek FAQ jaisi frontend ko bheji jaati hai
export interface FaqItemResponse extends FaqItemInput {
  id: string;
}

// Group jaisa frontend ko bheja jaata hai
export interface FaqGroupResponse {
  id: string;
  heading: string;
  icon: string;
  faqs: FaqItemResponse[];
}
