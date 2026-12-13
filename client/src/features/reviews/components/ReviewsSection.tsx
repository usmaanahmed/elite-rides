import { usePublicReviews } from '../hooks/usePublicReviews'
import type { PublicReview } from '../types/review'
import { ReviewCard } from './ReviewCard'
import { ReviewsSummary } from './ReviewsSummary'

// "Reviews" section on the home page: an auto slider of customer review cards.
// The cards move right to left in a loop and stop while the mouse is over them.
// The section stays hidden while loading, on error and when there are no reviews, so the page has no empty gap.
export function ReviewsSection() {
  const reviewsQuery = usePublicReviews()

  if (reviewsQuery.isPending || reviewsQuery.isError) {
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

  // Repeat the reviews until one set is wide enough to fill the screen (at least 8 cards),
  // then put that set twice in a row so the slider can loop without a gap.
  const oneSet: PublicReview[] = []
  while (oneSet.length < 8) {
    for (const review of reviewsWithText) {
      oneSet.push(review)
    }
  }
  const sliderReviews = [...oneSet, ...oneSet]

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="relative isolate overflow-hidden border-t border-white/10 py-24 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-bright">
            <span className="h-px w-8 bg-accent" />
            Reviews
            <span className="h-px w-8 bg-accent" />
          </p>
          <h2
            id="reviews-heading"
            className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-white sm:text-5xl lg:text-6xl"
          >
            What our customers say.
          </h2>
          <ReviewsSummary
            averageRating={reviewsQuery.data.averageRating}
            totalReviews={reviewsQuery.data.platformReviewCount}
            reviewUrl={reviewsQuery.data.reviewUrl}
          />
        </div>
      </div>

      {/* Auto slider: the edges fade out, and the row pauses when the mouse is over it */}
      <div className="group mt-14 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <ul className="flex w-max animate-marquee items-stretch group-hover:[animation-play-state:paused]">
          {sliderReviews.map((review, index) => (
            <li key={`${review.id}-${index}`} className="mr-6 w-80 shrink-0 sm:w-96">
              <ReviewCard review={review} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
