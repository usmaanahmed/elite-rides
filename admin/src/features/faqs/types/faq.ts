// One question with its answer
export type FaqItem = {
  id: string
  question: string
  answer: string
}

// A FAQ heading (with an icon) and the questions under it, as saved on the server
export type Faq = {
  id: string
  heading: string
  icon: string
  faqs: FaqItem[]
}

// One question with its answer inside the form (new ones have no id yet)
export type NewFaqItem = {
  question: string
  answer: string
}

// A FAQ heading ready to be sent to the server (also the values of the FAQ form)
export type NewFaq = {
  heading: string
  icon: string
  faqs: NewFaqItem[]
}
