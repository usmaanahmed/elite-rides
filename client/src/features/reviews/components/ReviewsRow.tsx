import type { PublicReview, ReviewPlatform } from '../types/review'
import { ReviewCard } from './ReviewCard'

type ReviewsRowProps = {
  reviews: PublicReview[]
  platform: ReviewPlatform
  // true = the row moves left to right, false = right to left
  moveRight: boolean
  // How many seconds one full loop takes (bigger = slower)
  loopSeconds: number
}

// One row of the reviews slider. The row pauses when the mouse is over it.
export function ReviewsRow({ reviews, platform, moveRight, loopSeconds }: ReviewsRowProps) {
  // Repeat the reviews until one set is wide enough to fill the screen (at least 6 cards),
  // then put that set twice in a row so the row can loop without a gap.
  const oneSet: PublicReview[] = []
  while (oneSet.length < 6) {
    for (const review of reviews) {
      oneSet.push(review)
    }
  }
  const rowReviews = [...oneSet, ...oneSet]

  const direction = moveRight ? 'reverse' : 'normal'

  return (
    <div className="group overflow-hidden py-3 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <ul
        className="flex w-max animate-marquee items-stretch group-hover:[animation-play-state:paused]"
        style={{ animationDuration: `${loopSeconds}s`, animationDirection: direction }}
      >
        {rowReviews.map((review, index) => (
          <li key={`${review.id}-${index}`} className="mr-6 w-[320px] shrink-0 sm:w-[400px]">
            <ReviewCard review={review} platform={platform} />
          </li>
        ))}
      </ul>
    </div>
  )
}
