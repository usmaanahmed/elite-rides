import { API_URL, getFileUrl } from '../../../shared/api/apiUrl'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { PublicPrivacyPolicy } from '../types/privacyPolicy'

// Images inside the text are saved as short paths ("/uploads/..."), the website needs the full link
function withFullImageLinks(privacyPolicy: PublicPrivacyPolicy): PublicPrivacyPolicy {
  const fullUploadsUrl = getFileUrl('/uploads/')
  const sections = privacyPolicy.sections.map((section) => ({
    ...section,
    content: section.content.replaceAll('src="/uploads/', `src="${fullUploadsUrl}`),
  }))
  return { sections }
}

// Loads the Privacy Policy sections
export async function getPublicPrivacyPolicy(): Promise<PublicPrivacyPolicy> {
  const response = await fetch(`${API_URL}/public/privacy-policy`)
  const privacyPolicy = (await readJsonResponse(response)) as PublicPrivacyPolicy
  return withFullImageLinks(privacyPolicy)
}
