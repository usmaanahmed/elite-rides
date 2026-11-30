import { z } from 'zod'

export const HEADING_MAX_LENGTH = 150

// True when the editor HTML has real text or an image (an empty editor gives "<p></p>")
function hasContent(html: string): boolean {
  const textOnly = html.replace(/<[^>]*>/g, '').trim()
  return textOnly !== '' || html.includes('<img')
}

// The rules for one section: a heading and some content
const privacyPolicySectionSchema = z.object({
  heading: z
    .string()
    .trim()
    .min(1, 'Enter the heading')
    .min(2, 'Heading must be at least 2 characters')
    .max(HEADING_MAX_LENGTH, `Heading must be ${HEADING_MAX_LENGTH} characters or fewer`),

  content: z.string().refine(hasContent, 'Write the content of this section'),
})

// The rules for the whole PrivacyPolicy form
export const privacyPolicyFormSchema = z.object({
  sections: z.array(privacyPolicySectionSchema).max(50, 'At most 50 sections are allowed'),
})
