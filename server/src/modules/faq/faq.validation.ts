// FAQ group ke input ko check karne wali Zod rules
import { z } from "zod";
import { FAQ_ICON_NAMES } from "./faq.types.js";

const faqItemSchema = z.object({
  question: z.string().trim().min(5, "Question must be at least 5 characters").max(300, "Question must be 300 characters or fewer"),
  answer: z.string().trim().min(2, "Answer must be at least 2 characters").max(3000, "Answer must be 3000 characters or fewer"),
});

export const faqSchema = z.object({
  heading: z.string().trim().min(2, "Heading must be at least 2 characters").max(100, "Heading must be 100 characters or fewer"),
  icon: z.enum(FAQ_ICON_NAMES, { message: "Choose an icon" }),
  faqs: z.array(faqItemSchema).min(1, "Add at least one FAQ").max(50, "A heading can have at most 50 FAQs"),
});
