import { useEffect, useState } from 'react'
import type { TouchEvent } from 'react'
import type { PlatformReviews, ReviewPlatform } from '../types/review'
import { getReviewPlatformInfo } from '../utils/reviewPlatforms'
import { PlatformLogo } from './PlatformLogo'
import { ReviewCard } from './ReviewCard'
import { ReviewsSummary } from './ReviewsSummary'

type ReviewsMobileSliderProps = {
  platforms: PlatformReviews[]
}

// How long one card stays on screen before the next one comes (milliseconds)
const AUTO_SLIDE_MS = 5000
// How far a finger must move sideways to count as a swipe (pixels)
const SWIPE_DISTANCE = 50

// Mobile version of the reviews section:
// tabs for the platforms, and below them ONE review card at a time.
// The card changes by itself every few seconds, and the user can also use the prev / next buttons or swipe.
export function ReviewsMobileSlider({ platforms }: ReviewsMobileSliderProps) {
  const [activePlatform, setActivePlatform] = useState<ReviewPlatform>(platforms[0].platform)
  const [cardIndex, setCardIndex] = useState(0)
  // Auto slide stops while a finger is on the card
  const [isTouching, setIsTouching] = useState(false)
  const [touchStartX, setTouchStartX] = useState(0)

  // Find the platform of the selected tab (fall back to the first one)
  let current = platforms[0]
  for (const item of platforms) {
    if (item.platform === activePlatform) {
      current = item
    }
  }
  const totalCards = current.reviews.length

  function showNextCard() {
    setCardIndex((previousIndex) => (previousIndex + 1) % totalCards)
  }

  function showPreviousCard() {
    setCardIndex((previousIndex) => (previousIndex - 1 + totalCards) % totalCards)
  }

  // A tab was clicked: show that platform, starting from its first review
  function selectPlatform(platform: ReviewPlatform) {
    setActivePlatform(platform)
    setCardIndex(0)
  }

  // Auto slide. The timer starts again every time the card or the tab changes,
  // so after the user presses next / prev, the new card gets the full time.
  useEffect(() => {
    if (isTouching || totalCards < 2) {
      return
    }
    const timer = window.setTimeout(showNextCard, AUTO_SLIDE_MS)
    return () => window.clearTimeout(timer)
    // showNextCard only uses totalCards, which is already in the list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardIndex, activePlatform, isTouching, totalCards])

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    setIsTouching(true)
    setTouchStartX(event.touches[0].clientX)
  }

  // Finger lifted: a swipe to the left shows the next card, to the right the previous one
  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    setIsTouching(false)
    const distance = event.changedTouches[0].clientX - touchStartX
    if (distance <= -SWIPE_DISTANCE) {
      showNextCard()
    } else if (distance >= SWIPE_DISTANCE) {
      showPreviousCard()
    }
  }

  const currentReview = current.reviews[cardIndex % totalCards]

  return (
    <div>
      {/* Tabs */}
      <div role="tablist" aria-label="Review platforms" className="grid grid-cols-3 gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1">
        {platforms.map((item) => {
          const isActive = item.platform === activePlatform
          let tabClass = 'text-white/60'
          if (isActive) {
            tabClass = 'bg-accent-ink text-white'
          }
          return (
            <button
              key={item.platform}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => selectPlatform(item.platform)}
              className={`flex items-center justify-center gap-1.5 rounded-full px-2 py-2.5 text-xs font-semibold transition-colors ${tabClass}`}
            >
              <PlatformLogo platform={item.platform} sizeClass="h-4 w-4" />
              <span className="truncate">{getReviewPlatformInfo(item.platform).name}</span>
            </button>
          )
        })}
      </div>

      {/* One card at a time. The key makes the card fade in again each time it changes. */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => setIsTouching(false)}
        className="mt-4 touch-pan-y select-none"
      >
        <div key={`${current.platform}-${cardIndex}`} className="h-full animate-fade-in">
          <ReviewCard review={currentReview} platform={current.platform} />
        </div>
      </div>

      {/* Platform rating and "Review us on ..." button, right below the card */}
      <div className="mt-4">
        <ReviewsSummary
          platform={current.platform}
          averageRating={current.data.averageRating}
          totalReviews={current.data.platformReviewCount}
          reviewUrl={current.data.reviewUrl}
        />
      </div>

      {/* Prev / next buttons with the card number */}
      <div className="mt-5 flex items-center justify-center gap-5">
        <button
          type="button"
          onClick={showPreviousCard}
          aria-label="Previous review"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white transition-colors active:bg-accent-ink"
        >
          <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 4l-6 6 6 6" />
          </svg>
        </button>
        <p className="min-w-16 text-center text-sm text-white/60">
          {(cardIndex % totalCards) + 1} / {totalCards}
        </p>
        <button
          type="button"
          onClick={showNextCard}
          aria-label="Next review"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white transition-colors active:bg-accent-ink"
        >
          <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 4l6 6-6 6" />
          </svg>
        </button>
      </div>
    </div>
  )
}
