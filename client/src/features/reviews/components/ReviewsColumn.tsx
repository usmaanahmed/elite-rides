import { useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import type { PublicReview, PublicReviewsData, ReviewPlatform } from '../types/review'
import { ReviewCard } from './ReviewCard'
import { ReviewsSummary } from './ReviewsSummary'

type ReviewsColumnProps = {
  platform: ReviewPlatform
  data: PublicReviewsData
  // Only the reviews that have some text
  reviews: PublicReview[]
  // How many seconds one full loop takes (bigger = slower)
  loopSeconds: number
}

// One column of the reviews section: the platform summary on top,
// and below it the review cards moving slowly from bottom to top in a loop.
// The column pauses when the mouse is over it, or when a finger is held on it (long press) on mobile.
export function ReviewsColumn({ platform, data, reviews, loopSeconds }: ReviewsColumnProps) {
  // Repeat the reviews until one set has at least 4 cards,
  // then put that set twice, so the column can loop without a gap.
  const oneSet: PublicReview[] = []
  while (oneSet.length < 4) {
    for (const review of reviews) {
      oneSet.push(review)
    }
  }
  const columnReviews = [...oneSet, ...oneSet]

  // Long press (touch) pause
  const [isPaused, setIsPaused] = useState(false)
  const pressTimer = useRef<number | undefined>(undefined)

  // Start a timer when a finger touches the column. If it stays down for 350ms, pause it.
  function handleTouchStart() {
    window.clearTimeout(pressTimer.current)
    pressTimer.current = window.setTimeout(() => setIsPaused(true), 350)
  }

  // Finger lifted: cancel the timer and play again
  function handleTouchEnd() {
    window.clearTimeout(pressTimer.current)
    setIsPaused(false)
  }

  const listStyle = {
    animationDuration: `${loopSeconds}s`,
    animationPlayState: isPaused ? 'paused' : undefined,
  } as CSSProperties

  return (
    <div className="flex min-w-0 flex-col items-center">
      <ReviewsSummary
        platform={platform}
        averageRating={data.averageRating}
        totalReviews={data.platformReviewCount}
        reviewUrl={data.reviewUrl}
      />

      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        onContextMenu={(event) => event.preventDefault()}
        className="group mt-4 h-[440px] w-full touch-pan-y select-none overflow-hidden sm:mt-6 sm:h-[560px] lg:h-[640px] [mask-image:linear-gradient(to_bottom,transparent,black_10%,black_90%,transparent)]"
      >
        <ul
          className="flex animate-marquee-up flex-col will-change-transform group-hover:[animation-play-state:paused]"
          style={listStyle}
        >
          {columnReviews.map((review, index) => (
            <li key={`${review.id}-${index}`} className="pb-6">
              <ReviewCard review={review} platform={platform} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
