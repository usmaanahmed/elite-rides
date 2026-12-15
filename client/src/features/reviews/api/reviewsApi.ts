import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { PublicReviewsData, ReviewPlatform } from '../types/review'
import { getReviewPlatformInfo } from '../utils/reviewPlatforms'

// Loads the customer reviews of one platform for the home page "Reviews" sections.
// The data address is public on Blootrue, anyone can read it.
export async function getPublicReviews(platform: ReviewPlatform): Promise<PublicReviewsData> {
  const platformInfo = getReviewPlatformInfo(platform)
  const response = await fetch(`https://api.blootrue.com/api/widgets/embed/${platformInfo.embedId}/data`)
  return (await readJsonResponse(response)) as PublicReviewsData
}
