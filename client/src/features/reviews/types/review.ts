// The websites our reviews come from
export type ReviewPlatform = 'google' | 'tripadvisor' | 'trustpilot'

// One customer review, from the Blootrue reviews data
export type PublicReview = {
  id: string
  fullName: string
  // Photo of the reviewer. It can be empty, then we show the first letter of the name.
  profileImage: string
  // 1 to 5
  rating: number
  text: string
  // Date as text, e.g. "2026-11-23T09:33:46.696Z"
  reviewDate: string
}

// All the reviews data of one platform profile (Google, Tripadvisor or Trustpilot)
export type PublicReviewsData = {
  reviews: PublicReview[]
  // e.g. 4.4
  averageRating: number
  // How many reviews we have in total on that platform, e.g. 218
  platformReviewCount: number
  // Link where a customer can write a new review on that platform
  reviewUrl: string
}
