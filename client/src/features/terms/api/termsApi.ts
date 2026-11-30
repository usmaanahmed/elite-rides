import { API_URL, getFileUrl } from '../../../shared/api/apiUrl'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { PublicTerms } from '../types/terms'

// Images inside the text are saved as short paths ("/uploads/..."), the website needs the full link
function withFullImageLinks(terms: PublicTerms): PublicTerms {
  const fullUploadsUrl = getFileUrl('/uploads/')
  const sections = terms.sections.map((section) => ({
    ...section,
    content: section.content.replaceAll('src="/uploads/', `src="${fullUploadsUrl}`),
  }))
  return { sections }
}

// Loads the Terms & Conditions sections
export async function getPublicTerms(): Promise<PublicTerms> {
  const response = await fetch(`${API_URL}/public/terms`)
  const terms = (await readJsonResponse(response)) as PublicTerms
  return withFullImageLinks(terms)
}
