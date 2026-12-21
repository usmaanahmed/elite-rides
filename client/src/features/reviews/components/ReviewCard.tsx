import { formatReviewAge } from '../utils/formatReviewAge'
import type { PublicReview, ReviewPlatform } from '../types/review'
import { PlatformLogo } from './PlatformLogo'
import { ReviewStars } from './ReviewStars'

type ReviewCardProps = {
  review: PublicReview
  platform: ReviewPlatform
}

// One premium review card of the slider: stars with the platform logo, the review text,
// and the reviewer (photo, name, date) at the bottom.
export function ReviewCard({ review, platform }: ReviewCardProps) {
  const firstLetter = review.fullName.charAt(0).toUpperCase()

  return (
    <article className="group/card relative flex h-full flex-col overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-b from-white/[0.08] to-white/[0.02] p-6 sm:p-8 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)] transition-all sm:backdrop-blur-sm duration-500 hover:-translate-y-1.5 hover:border-accent/60 hover:shadow-[0_30px_70px_-20px_rgba(249,115,22,0.35)]">
      {/* Soft glow in the top corner that grows when the mouse is over the card (hidden on phones: big blurs use a lot of iPhone memory) */}
      <div className="pointer-events-none absolute -right-16 -top-16 hidden h-48 w-48 sm:block rounded-full bg-accent/10 blur-3xl transition-opacity duration-500 group-hover/card:bg-accent/25" />

      {/* Big decorative quote mark */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-7 top-3 font-serif text-[120px] leading-none text-white/[0.06]"
      >
        &rdquo;
      </span>

      <div className="relative flex items-center justify-between">
        <ReviewStars rating={review.rating} sizeClass="h-5 w-5" />
        <PlatformLogo platform={platform} sizeClass="h-6 w-6" />
      </div>

      <p className="relative mt-4 line-clamp-5 min-h-[6rem] text-[15px] sm:mt-6 sm:line-clamp-6 sm:min-h-0 sm:text-base leading-relaxed text-white/85">{review.text}</p>

      <div className="relative mt-auto flex items-center gap-4 border-t border-white/10 pt-6">
        {review.profileImage !== '' ? (
          <img
            src={review.profileImage}
            alt=""
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="h-12 w-12 rounded-full object-cover ring-2 ring-accent/40"
          />
        ) : (
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-lg font-semibold text-white ring-2 ring-accent/40">
            {firstLetter}
          </span>
        )}
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 font-semibold text-white">
            <span className="truncate">{review.fullName}</span>
            <svg viewBox="0 0 20 20" aria-label="Verified review" className="h-4 w-4 shrink-0 text-sky-400" fill="currentColor">
              <path fillRule="evenodd" d="M10 1.5l2.2 1.6 2.7-.1.9 2.6 2.2 1.6-.8 2.6.8 2.6-2.2 1.6-.9 2.6-2.7-.1L10 18.5l-2.2-1.6-2.7.1-.9-2.6-2.2-1.6.8-2.6-.8-2.6 2.2-1.6.9-2.6 2.7.1L10 1.5zm3.4 6.1a.75.75 0 00-1.1-.1L9 10.8 7.7 9.5a.75.75 0 00-1.1 1l1.9 1.9a.75.75 0 001.1 0l3.8-4.1a.75.75 0 000-.7z" clipRule="evenodd" />
            </svg>
          </p>
          <p className="text-sm text-white/50">{formatReviewAge(review.reviewDate)}</p>
        </div>
      </div>
    </article>
  )
}
