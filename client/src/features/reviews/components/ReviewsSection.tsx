import { usePublicReviews } from '../hooks/usePublicReviews'
import type { PlatformReviews, PublicReview, PublicReviewsData, ReviewPlatform } from '../types/review'
import { ReviewsColumn } from './ReviewsColumn'
import { ReviewsMobileSlider } from './ReviewsMobileSlider'

// Keeps only the reviews that have some text (empty reviews are not worth a card)
function getReviewsWithText(data: PublicReviewsData | undefined): PublicReview[] {
  const reviewsWithText: PublicReview[] = []
  if (data === undefined) {
    return reviewsWithText
  }
  for (const review of data.reviews) {
    if (review.text.trim() !== '') {
      reviewsWithText.push(review)
    }
  }
  return reviewsWithText
}

// Adds a platform to the list, but only when it loaded and has at least one review with text
function addPlatform(
  list: PlatformReviews[],
  platform: ReviewPlatform,
  data: PublicReviewsData | undefined,
  loopSeconds: number,
): void {
  if (data === undefined) {
    return
  }
  const reviews = getReviewsWithText(data)
  if (reviews.length > 0) {
    list.push({ platform, data, reviews, loopSeconds })
  }
}

// One "Reviews" section on the home page for all 3 platforms (Google, Tripadvisor, Trustpilot).
// Desktop: one row with 3 columns. The reviews of each column move from bottom to top in a loop
// and stop while the mouse is over them.
// Mobile: tabs for the platforms and one review card at a time (auto, buttons and swipe).
// A platform with no reviews (or an error) is left out. If none has reviews, the section is hidden.
export function ReviewsSection() {
  const googleQuery = usePublicReviews('google')
  const tripadvisorQuery = usePublicReviews('tripadvisor')
  const trustpilotQuery = usePublicReviews('trustpilot')

  // While loading, keep an empty block of similar height, so the page below does not jump
  // when the reviews appear (this jump made iPhone Safari scroll to the wrong place).
  if (googleQuery.isPending || tripadvisorQuery.isPending || trustpilotQuery.isPending) {
    return <section id="reviews" aria-busy="true" className="min-h-[900px] border-t border-white/10" />
  }

  // Each column goes at a slightly different speed, so they do not move in step
  const columns: PlatformReviews[] = []
  addPlatform(columns, 'google', googleQuery.data, 90)
  addPlatform(columns, 'tripadvisor', tripadvisorQuery.data, 110)
  addPlatform(columns, 'trustpilot', trustpilotQuery.data, 100)

  if (columns.length === 0) {
    return null
  }

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="relative isolate overflow-hidden border-t border-white/10 py-24 sm:py-28 lg:py-32"
    >
      {/* Soft orange glow behind the section */}
      <div className="pointer-events-none absolute left-1/2 top-1/3 -z-10 hidden h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-accent/10 blur-[120px] sm:block" />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-bright">
            <span className="h-px w-8 bg-accent" />
            Customer reviews
            <span className="h-px w-8 bg-accent" />
          </p>
          <h2
            id="reviews-heading"
            className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-white sm:text-5xl lg:text-6xl"
          >
            What our customers say.
          </h2>
        </div>

        {/* Phones and tablets: tabs + one card at a time */}
        <div className="mx-auto mt-10 max-w-xl sm:mt-14 lg:hidden">
          <ReviewsMobileSlider platforms={columns} />
        </div>

        {/* Desktop: one row, 3 columns */}
        <div className="mt-14 hidden grid-cols-3 gap-6 lg:grid">
          {columns.map((column) => (
            <ReviewsColumn
              key={column.platform}
              platform={column.platform}
              data={column.data}
              reviews={column.reviews}
              loopSeconds={column.loopSeconds}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
