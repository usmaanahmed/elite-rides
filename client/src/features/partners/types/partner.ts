// A partner the office has saved on the admin panel's "Partners" page,
// from GET /api/public/partners
export type PublicPartner = {
  id: string
  name: string
  // e.g. "/uploads/partners/1700000000-123.png" (use getFileUrl)
  logoUrl: string
}
