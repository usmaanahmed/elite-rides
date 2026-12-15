import type { ReviewPlatform } from '../types/review'

type ReviewPlatformInfo = {
  // Name shown to the customer, e.g. "Tripadvisor"
  name: string
  // The Blootrue widget id that holds the reviews of this platform
  embedId: string
  // Id of the section on the page
  sectionId: string
  // Big heading of the section
  heading: string
}

// Everything that is different between Google, Tripadvisor and Trustpilot
export function getReviewPlatformInfo(platform: ReviewPlatform): ReviewPlatformInfo {
  if (platform === 'tripadvisor') {
    return {
      name: 'Tripadvisor',
      embedId: 'SAABelQXyUOS',
      sectionId: 'reviews-tripadvisor',
      heading: 'Loved by travellers.',
    }
  }

  if (platform === 'trustpilot') {
    return {
      name: 'Trustpilot',
      embedId: 'E1DO6Tt2BiBx',
      sectionId: 'reviews-trustpilot',
      heading: 'Trusted by our clients.',
    }
  }

  return {
    name: 'Google',
    embedId: 'dpMlBfO3enuF',
    sectionId: 'reviews',
    heading: 'What our customers say.',
  }
}
