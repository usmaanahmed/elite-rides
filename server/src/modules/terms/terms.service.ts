// Terms & Conditions ki business logic
import { cleanBlogContent, hasBlogContent } from "../blog/blog.content.js";
import { findTerms, saveTerms } from "./terms.repository.js";
import { TermsInput, TermsRecord, TermsResponse, TermsSectionResponse } from "./terms.types.js";

// Database wale document ko frontend ke format me badalta hai
function toTermsResponse(terms: TermsRecord | null): TermsResponse {
  const sections: TermsSectionResponse[] = [];

  if (terms) {
    for (const section of terms.sections) {
      sections.push({
        id: section._id.toString(),
        heading: section.heading,
        content: section.content,
      });
    }
  }

  return { sections };
}

export async function getTerms(): Promise<TermsResponse> {
  const terms = await findTerms();
  return toTermsResponse(terms as unknown as TermsRecord | null);
}

// Sections save karta hai. Content se khatarnak HTML hata deta hai, aur khaali content wale section chhod deta hai
export async function updateTerms(input: TermsInput): Promise<TermsResponse> {
  const cleanSections = [];

  for (const section of input.sections) {
    const cleanContent = cleanBlogContent(section.content);
    if (hasBlogContent(cleanContent)) {
      cleanSections.push({ heading: section.heading, content: cleanContent });
    }
  }

  const savedTerms = await saveTerms({ sections: cleanSections });
  return toTermsResponse(savedTerms as unknown as TermsRecord);
}
