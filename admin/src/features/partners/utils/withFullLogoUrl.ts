import { getFileUrl } from '../../../shared/api/apiUrl'
import type { Partner } from '../types/partner'

// The server sends the logo as a short path ("/uploads/partners/logo.png").
// This turns it into a full link the <img> tag can load.
export function withFullLogoUrl(partner: Partner): Partner {
  return { ...partner, logoUrl: getFileUrl(partner.logoUrl) ?? '' }
}
