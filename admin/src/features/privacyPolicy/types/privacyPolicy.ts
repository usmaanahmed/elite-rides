// One section of the Privacy Policy: a heading and its text (HTML from the editor)
export type PrivacyPolicySection = {
  id: string
  heading: string
  content: string
}

// The whole page as saved on the server
export type PrivacyPolicy = {
  sections: PrivacyPolicySection[]
}

// One section inside the form (new sections have no id yet)
export type PrivacyPolicyFormSection = {
  heading: string
  content: string
}

// The values of the PrivacyPolicy form (also what is sent to the server)
export type PrivacyPolicyFormValues = {
  sections: PrivacyPolicyFormSection[]
}
