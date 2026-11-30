import { apiFetch } from '../../../shared/api/apiFetch'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import { toFullImageLinks, toShortImageLinks } from '../../blogs/utils/blogImageLinks'
import type { Terms, TermsFormValues } from '../types/terms'

// Image links inside the text are full links while editing, and short paths on the server
function withFullImageLinks(terms: Terms): Terms {
  const sections = terms.sections.map((section) => ({ ...section, content: toFullImageLinks(section.content) }))
  return { sections }
}

// Loads the Terms & Conditions sections
export async function getTerms(): Promise<Terms> {
  const response = await apiFetch('/terms')
  const terms = (await readJsonResponse(response)) as Terms
  return withFullImageLinks(terms)
}

// Saves all the sections
export async function saveTerms(values: TermsFormValues): Promise<Terms> {
  const sections = values.sections.map((section) => ({
    heading: section.heading,
    content: toShortImageLinks(section.content),
  }))

  const response = await apiFetch('/terms', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sections }),
  })
  const terms = (await readJsonResponse(response)) as Terms
  return withFullImageLinks(terms)
}
