// Privacy Policy ki business logic
import { cleanBlogContent, hasBlogContent } from "../blog/blog.content.js";
import { findPrivacyPolicy, savePrivacyPolicy } from "./privacyPolicy.repository.js";
import { PrivacyPolicyInput, PrivacyPolicyRecord, PrivacyPolicyResponse, PrivacyPolicySectionResponse } from "./privacyPolicy.types.js";

// Database wale document ko frontend ke format me badalta hai
function toPrivacyPolicyResponse(privacyPolicy: PrivacyPolicyRecord | null): PrivacyPolicyResponse {
  const sections: PrivacyPolicySectionResponse[] = [];

  if (privacyPolicy) {
    for (const section of privacyPolicy.sections) {
      sections.push({
        id: section._id.toString(),
        heading: section.heading,
        content: section.content,
      });
    }
  }

  return { sections };
}

export async function getPrivacyPolicy(): Promise<PrivacyPolicyResponse> {
  const privacyPolicy = await findPrivacyPolicy();
  return toPrivacyPolicyResponse(privacyPolicy as unknown as PrivacyPolicyRecord | null);
}

// Sections save karta hai. Content se khatarnak HTML hata deta hai, aur khaali content wale section chhod deta hai
export async function updatePrivacyPolicy(input: PrivacyPolicyInput): Promise<PrivacyPolicyResponse> {
  const cleanSections = [];

  for (const section of input.sections) {
    const cleanContent = cleanBlogContent(section.content);
    if (hasBlogContent(cleanContent)) {
      cleanSections.push({ heading: section.heading, content: cleanContent });
    }
  }

  const savedPrivacyPolicy = await savePrivacyPolicy({ sections: cleanSections });
  return toPrivacyPolicyResponse(savedPrivacyPolicy as unknown as PrivacyPolicyRecord);
}
