import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { PublicReviewsData } from '../types/review'

// The data address of our reviews widget on Blootrue (it is public, anyone can read it)
const REVIEWS_DATA_URL = 'https://api.blootrue.com/api/widgets/embed/dpMlBfO3enuF/data'

// Loads our customer reviews for the home page "Reviews" section
export async function getPublicReviews(): Promise<PublicReviewsData> {
  const response = await fetch(REVIEWS_DATA_URL)
  return (await readJsonResponse(response)) as PublicReviewsData
}
