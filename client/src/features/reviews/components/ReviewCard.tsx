import { formatReviewAge } from '../utils/formatReviewAge'
import type { PublicReview } from '../types/review'
import { ReviewStars } from './ReviewStars'

type ReviewCardProps = {
  review: PublicReview
}

// One review card of the slider: reviewer photo and name, stars, and the review text
export function ReviewCard({ review }: ReviewCardProps) {
  const firstLetter = review.fullName.charAt(0).toUpperCase()

  return (
    <article className="flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.04] p-7 transition-colors duration-300 hover:border-accent/50 hover:bg-white/[0.07]">
      <div className="flex items-center gap-4">
        {review.profileImage !== '' ? (
          <img
            src={review.profileImage}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-12 w-12 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-lg font-semibold text-white">
            {firstLetter}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate font-semibold text-white">{review.fullName}</p>
          <p className="text-sm text-white/50">{formatReviewAge(review.reviewDate)}</p>
        </div>
      </div>

      <div className="mt-5">
        <ReviewStars rating={review.rating} sizeClass="h-5 w-5" />
      </div>

      <p className="mt-4 line-clamp-5 text-[15px] leading-relaxed text-white/80">{review.text}</p>

      <p className="mt-auto pt-6 text-xs font-semibold uppercase tracking-[0.18em] text-white/40">
        Verified Google review
      </p>
    </article>
  )
}
