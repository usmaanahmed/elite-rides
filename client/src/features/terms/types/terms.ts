// One section of the Terms & Conditions: a heading and its text (HTML written in the admin panel)
export type PublicTermsSection = {
  id: string
  heading: string
  content: string
}

// The whole Terms & Conditions page
export type PublicTerms = {
  sections: PublicTermsSection[]
}
