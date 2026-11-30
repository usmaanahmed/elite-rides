// One section of the Terms & Conditions: a heading and its text (HTML from the editor)
export type TermsSection = {
  id: string
  heading: string
  content: string
}

// The whole page as saved on the server
export type Terms = {
  sections: TermsSection[]
}

// One section inside the form (new sections have no id yet)
export type TermsFormSection = {
  heading: string
  content: string
}

// The values of the Terms form (also what is sent to the server)
export type TermsFormValues = {
  sections: TermsFormSection[]
}
