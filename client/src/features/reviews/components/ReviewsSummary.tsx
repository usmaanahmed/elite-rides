import { ReviewStars } from './ReviewStars'

type ReviewsSummaryProps = {
  averageRating: number
  totalReviews: number
  // Link to write a new review on Google
  reviewUrl: string
}

// Under the heading: the average rating, the stars, the number of reviews and a "Write a review" button
export function ReviewsSummary({ averageRating, totalReviews, reviewUrl }: ReviewsSummaryProps) {
  return (
    <div className="mt-8 flex flex-col items-center gap-5 sm:flex-row sm:gap-8">
      <div className="flex items-center gap-4">
        <span className="text-5xl font-semibold tracking-tight text-white">{averageRating.toFixed(1)}</span>
        <div>
          <ReviewStars rating={averageRating} sizeClass="h-5 w-5" />
          <p className="mt-1 text-sm text-white/60">{totalReviews} reviews on Google</p>
        </div>
      </div>

      {reviewUrl !== '' && (
        <a
          href={reviewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-accent hover:bg-accent"
        >
          Review us on Google
        </a>
      )}
    </div>
  )
}
