// One question with its answer
export type PublicFaqItem = {
  id: string
  question: string
  answer: string
}

// One heading (with an icon name) and the questions under it, from GET /api/public/faqs
// (the office manages these on the admin panel's "FAQs" page)
export type PublicFaq = {
  id: string
  heading: string
  icon: string
  faqs: PublicFaqItem[]
}
