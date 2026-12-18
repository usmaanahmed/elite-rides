import { useRef, useState } from 'react'
import type { CSSProperties } from 'react'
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

// One row of the reviews slider.
// The row pauses when the mouse is over it, or when a finger is held on it (long press) on mobile.
// On mobile the row also moves slower.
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

  // Long press (touch) pause
  const [isPaused, setIsPaused] = useState(false)
  const pressTimer = useRef<number | undefined>(undefined)

  // Start a timer when a finger touches the row. If it stays down for 350ms, pause the row.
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
    '--loop-seconds': `${loopSeconds}s`,
    animationDirection: direction,
    animationPlayState: isPaused ? 'paused' : undefined,
  } as CSSProperties

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      onContextMenu={(event) => event.preventDefault()}
      className="group touch-pan-y select-none overflow-hidden py-3 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
    >
      <ul
        className="flex w-max animate-marquee will-change-transform items-stretch [animation-duration:calc(var(--loop-seconds)*1.8)] group-hover:[animation-play-state:paused] sm:[animation-duration:var(--loop-seconds)]"
        style={listStyle}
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
