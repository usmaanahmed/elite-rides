import type { ReviewPlatform } from '../types/review'
import { getReviewPlatformInfo } from '../utils/reviewPlatforms'
import { PlatformLogo } from './PlatformLogo'
import { ReviewStars } from './ReviewStars'

type ReviewsSummaryProps = {
  platform: ReviewPlatform
  averageRating: number
  totalReviews: number
  // Link to write a new review on the platform
  reviewUrl: string
}

// Under the heading: a glass panel with the platform logo, the average rating, the stars,
// the number of reviews and a "Review us on ..." button
export function ReviewsSummary({ platform, averageRating, totalReviews, reviewUrl }: ReviewsSummaryProps) {
  const platformName = getReviewPlatformInfo(platform).name

  return (
    <div className="flex w-full flex-col items-center gap-3 rounded-3xl border border-white/10 bg-white/[0.04] p-4 sm:gap-4 sm:p-5 sm:backdrop-blur">
      <div className="flex items-center gap-4">
        <PlatformLogo platform={platform} sizeClass="h-8 w-8" />
        <span className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{averageRating.toFixed(1)}</span>
        <div className="text-left">
          <ReviewStars rating={averageRating} sizeClass="h-4 w-4" />
          <p className="mt-1 text-xs text-white/60">
            Based on {totalReviews} {platformName} reviews
          </p>
        </div>
      </div>

      {reviewUrl !== '' && (
        <a
          href={reviewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-accent-ink px-5 py-2.5 text-sm font-semibold sm:px-6 sm:py-3 text-white transition-colors hover:bg-accent-bright"
        >
          Review us on {platformName}
        </a>
      )}
    </div>
  )
}
