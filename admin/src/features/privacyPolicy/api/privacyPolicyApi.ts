import { apiFetch } from '../../../shared/api/apiFetch'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import { toFullImageLinks, toShortImageLinks } from '../../blogs/utils/blogImageLinks'
import type { PrivacyPolicy, PrivacyPolicyFormValues } from '../types/privacyPolicy'

// Image links inside the text are full links while editing, and short paths on the server
function withFullImageLinks(privacyPolicy: PrivacyPolicy): PrivacyPolicy {
  const sections = privacyPolicy.sections.map((section) => ({ ...section, content: toFullImageLinks(section.content) }))
  return { sections }
}

// Loads the Privacy Policy sections
export async function getPrivacyPolicy(): Promise<PrivacyPolicy> {
  const response = await apiFetch('/privacy-policy')
  const privacyPolicy = (await readJsonResponse(response)) as PrivacyPolicy
  return withFullImageLinks(privacyPolicy)
}

// Saves all the sections
export async function savePrivacyPolicy(values: PrivacyPolicyFormValues): Promise<PrivacyPolicy> {
  const sections = values.sections.map((section) => ({
    heading: section.heading,
    content: toShortImageLinks(section.content),
  }))

  const response = await apiFetch('/privacy-policy', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sections }),
  })
  const privacyPolicy = (await readJsonResponse(response)) as PrivacyPolicy
  return withFullImageLinks(privacyPolicy)
}
