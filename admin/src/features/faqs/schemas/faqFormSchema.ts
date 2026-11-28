import { z } from 'zod'

export const HEADING_MAX_LENGTH = 100
export const QUESTION_MAX_LENGTH = 300
export const ANSWER_MAX_LENGTH = 3000

// The rules for one question inside the form (same limits as the server)
const faqItemSchema = z.object({
  question: z
    .string()
    .trim()
    .min(1, 'Enter the question')
    .min(5, 'Question must be at least 5 characters')
    .max(QUESTION_MAX_LENGTH, `Question must be ${QUESTION_MAX_LENGTH} characters or fewer`),

  answer: z
    .string()
    .trim()
    .min(1, 'Enter the answer')
    .min(2, 'Answer must be at least 2 characters')
    .max(ANSWER_MAX_LENGTH, `Answer must be ${ANSWER_MAX_LENGTH} characters or fewer`),
})

// The rules for the Add / Edit FAQ form: a heading, an icon and at least one question
export const faqFormSchema = z.object({
  heading: z
    .string()
    .trim()
    .min(1, 'Enter the heading')
    .min(2, 'Heading must be at least 2 characters')
    .max(HEADING_MAX_LENGTH, `Heading must be ${HEADING_MAX_LENGTH} characters or fewer`),

  icon: z.string().min(1, 'Choose an icon'),

  faqs: z.array(faqItemSchema).min(1, 'Add at least one FAQ'),
})
