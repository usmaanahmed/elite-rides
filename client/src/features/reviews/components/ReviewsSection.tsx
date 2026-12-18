import { usePublicReviews } from '../hooks/usePublicReviews'
import type { PublicReview, ReviewPlatform } from '../types/review'
import { getReviewPlatformInfo } from '../utils/reviewPlatforms'
import { ReviewsRow } from './ReviewsRow'
import { ReviewsSummary } from './ReviewsSummary'

type ReviewsSectionProps = {
  platform: ReviewPlatform
}

// "Reviews" section on the home page for one platform (Google, Tripadvisor or Trustpilot):
// two auto sliders of customer review cards.
// The rows move in opposite directions in a loop and stop while the mouse is over them.
// The section stays hidden while loading, on error and when there are no reviews, so the page has no empty gap.
export function ReviewsSection({ platform }: ReviewsSectionProps) {
  const platformInfo = getReviewPlatformInfo(platform)
  const reviewsQuery = usePublicReviews(platform)

  // While loading, keep an empty block of similar height, so the page below does not jump
  // when the reviews appear (this jump made iPhone Safari scroll to the wrong place).
  if (reviewsQuery.isPending) {
    return <section id={platformInfo.sectionId} aria-busy="true" className="min-h-[640px] border-t border-white/10" />
  }

  if (reviewsQuery.isError) {
    return null
  }

  // Only reviews that have some text are worth showing on a card
  const reviewsWithText: PublicReview[] = []
  for (const review of reviewsQuery.data.reviews) {
    if (review.text.trim() !== '') {
      reviewsWithText.push(review)
    }
  }
  if (reviewsWithText.length === 0) {
    return null
  }

  // The second row shows the same reviews in reverse order, so the two rows look different
  const reversedReviews = [...reviewsWithText].reverse()

  return (
    <section
      id={platformInfo.sectionId}
      aria-labelledby={`${platformInfo.sectionId}-heading`}
      className="relative isolate overflow-hidden border-t border-white/10 py-24 sm:py-28 lg:py-32"
    >
      {/* Soft orange glow behind the section */}
      <div className="pointer-events-none absolute left-1/2 top-1/3 -z-10 hidden h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-accent/10 blur-[120px] sm:block" />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-bright">
            <span className="h-px w-8 bg-accent" />
            {platformInfo.name} reviews
            <span className="h-px w-8 bg-accent" />
          </p>
          <h2
            id={`${platformInfo.sectionId}-heading`}
            className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-white sm:text-5xl lg:text-6xl"
          >
            {platformInfo.heading}
          </h2>
          <ReviewsSummary
            platform={platform}
            averageRating={reviewsQuery.data.averageRating}
            totalReviews={reviewsQuery.data.platformReviewCount}
            reviewUrl={reviewsQuery.data.reviewUrl}
          />
        </div>
      </div>

      {/* Two sliders: the top row moves right to left, the bottom row left to right. Both pause on hover. */}
      <div className="mt-14 flex flex-col gap-3">
        <ReviewsRow reviews={reviewsWithText} platform={platform} moveRight={false} loopSeconds={110} />
        {/* The second row is hidden on mobile, so mobile shows a single row */}
        <div className="hidden sm:block">
          <ReviewsRow reviews={reversedReviews} platform={platform} moveRight={true} loopSeconds={130} />
        </div>
      </div>
    </section>
  )
}
