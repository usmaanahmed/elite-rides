// A partner as saved on the server
export type Partner = {
  id: string
  name: string
  // Full link the <img> tag can load
  logoUrl: string
}

// A partner ready to be sent to the server. The logo is only needed when it was picked (always for add, optional for edit).
export type NewPartner = {
  name: string
  logo: File | null
}

// The values exactly as they sit in the Partner form
export type PartnerFormValues = {
  name: string
  // A newly picked logo (null = none picked; when editing, this keeps the saved logo)
  logo: File | null
}
