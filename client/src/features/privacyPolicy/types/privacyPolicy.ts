// One section of the Privacy Policy: a heading and its text (HTML written in the admin panel)
export type PublicPrivacyPolicySection = {
  id: string
  heading: string
  content: string
}

// The whole Privacy Policy page
export type PublicPrivacyPolicy = {
  sections: PublicPrivacyPolicySection[]
}
