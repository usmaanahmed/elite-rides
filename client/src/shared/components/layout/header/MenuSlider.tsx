import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { MouseEvent, PointerEvent, ReactNode } from 'react'
import { formatTwoDigits } from '../../../../features/fleet/utils/formatTwoDigits'
import { MENU_CARDS_PER_PAGE } from '../../../constants/navigation'

// Space between two cards in pixels
const CARD_GAP_PX = 12

// How far (px) a finger or mouse must move sideways to count as a swipe
const SWIPE_DISTANCE_PX = 40

// Mouse wheel / touchpad: smallest scroll that counts, and how long to wait before the next page change
// (a touchpad keeps sending small "inertia" scrolls after one swipe)
const WHEEL_MIN_DISTANCE = 4
const WHEEL_COOLDOWN_MS = 650

type MenuSliderProps = {
  // One element per card (e.g. <MenuPhotoCard />)
  cards: ReactNode[]
  // What the cards are called ("airports", "tours"), shown next to the count
  itemName: string
  // Unique id of the card row (the arrow buttons point to it)
  trackId: string
}

type SliderDotProps = {
  pageNumber: number
  isActive: boolean
  isPaused: boolean
  onSelect: () => void
  // Called when the active dot's orange bar has filled up = time for the next page
  onTimeUp: () => void
}

// One dot under the slider. The active dot is a longer bar that slowly fills with orange:
// when it is full, the next page slides in. (The fill stops while the slider is paused.)
// Visitors who prefer less motion see a full bar and no automatic sliding.
function SliderDot({ pageNumber, isActive, isPaused, onSelect, onTimeUp }: SliderDotProps) {
  if (!isActive) {
    return (
      <button type="button" onClick={onSelect} aria-label={'Show page ' + pageNumber} className="group/dot py-2">
        <span className="block size-1.5 rounded-full bg-white/25 transition-colors group-hover/dot:bg-white/60" />
      </button>
    )
  }

  let playState = 'running'
  if (isPaused) {
    playState = 'paused'
  }

  return (
    <button type="button" aria-label={'Page ' + pageNumber} aria-current="true" className="py-2">
      <span className="relative block h-1.5 w-9 overflow-hidden rounded-full bg-white/15">
        <span
          onAnimationEnd={onTimeUp}
          style={{ animationPlayState: playState }}
          className="absolute inset-0 origin-left rounded-full bg-accent motion-safe:animate-menu-progress"
        />
      </span>
    </button>
  )
}

// Round arrow button look (previous / next)
const ARROW_BUTTON_CLASSES =
  'grid size-9 place-items-center rounded-full border border-white/15 text-white transition hover:border-white hover:bg-white hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40'

// Card slider inside a mega menu: shows 3 cards at a time and slides to the next 3 by itself
// (after the last cards it starts again from the first). It also moves with:
// a swipe (finger or mouse drag), the mouse wheel / touchpad, the arrow buttons and the dots.
// It waits while the mouse is over the cards.
export function MenuSlider({ cards, itemName, trackId }: MenuSliderProps) {
  const [pageIndex, setPageIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  const cardsAreaRef = useRef<HTMLDivElement>(null)
  // Where the finger / mouse went down (null = nothing is pressed right now)
  const dragStartX = useRef<number | null>(null)
  // true = the last press was a swipe, so the click that follows must not open a card link
  const wasSwipe = useRef(false)
  // Time (ms) before which the wheel may not change the page again
  const wheelBlockedUntil = useRef(0)

  const pageCount = Math.ceil(cards.length / MENU_CARDS_PER_PAGE)
  const hasManyPages = pageCount > 1

  function showNextPage(): void {
    if (pageIndex >= pageCount - 1) {
      setPageIndex(0)
    } else {
      setPageIndex(pageIndex + 1)
    }
  }

  function showPreviousPage(): void {
    if (pageIndex <= 0) {
      setPageIndex(pageCount - 1)
    } else {
      setPageIndex(pageIndex - 1)
    }
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>): void {
    dragStartX.current = event.clientX
    wasSwipe.current = false
  }

  // Finger / mouse released: a long enough sideways move changes the page
  function handlePointerUp(event: PointerEvent<HTMLDivElement>): void {
    if (dragStartX.current === null || !hasManyPages) {
      return
    }
    const distance = event.clientX - dragStartX.current
    dragStartX.current = null

    if (distance <= -SWIPE_DISTANCE_PX) {
      wasSwipe.current = true
      showNextPage()
    } else if (distance >= SWIPE_DISTANCE_PX) {
      wasSwipe.current = true
      showPreviousPage()
    }
  }

  function handlePointerCancel(): void {
    dragStartX.current = null
  }

  // After a swipe, stop the click so the card link underneath doesn't open
  function handleClickCapture(event: MouseEvent<HTMLDivElement>): void {
    if (wasSwipe.current) {
      event.preventDefault()
      event.stopPropagation()
      wasSwipe.current = false
    }
  }

  // Mouse wheel / touchpad over the cards changes the page (down or right = next, up or left = previous).
  // Added by hand (not onWheel) because React's onWheel can't stop the page from scrolling at the same time.
  useEffect(() => {
    const cardsArea = cardsAreaRef.current
    if (!cardsArea || !hasManyPages) {
      return
    }

    function handleWheel(event: WheelEvent): void {
      event.preventDefault()

      // Use whichever direction moved more (sideways on a touchpad, up/down on a mouse wheel)
      let distance = event.deltaY
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
        distance = event.deltaX
      }

      const now = performance.now()
      if (now < wheelBlockedUntil.current || Math.abs(distance) < WHEEL_MIN_DISTANCE) {
        return
      }
      wheelBlockedUntil.current = now + WHEEL_COOLDOWN_MS

      if (distance > 0) {
        showNextPage()
      } else {
        showPreviousPage()
      }
    }

    cardsArea.addEventListener('wheel', handleWheel, { passive: false })
    return () => cardsArea.removeEventListener('wheel', handleWheel)
  })

  // Width of one card so that exactly 3 cards (and their gaps) fill the row
  const totalGapPx = CARD_GAP_PX * (MENU_CARDS_PER_PAGE - 1)
  const cardWidth = 'calc((100% - ' + totalGapPx + 'px) / ' + MENU_CARDS_PER_PAGE + ')'

  // Slide the whole row to the left by one full row width per page (plus the gap, so the next page lines up)
  const slideAmount = 'calc(' + pageIndex * -100 + '% - ' + pageIndex * CARD_GAP_PX + 'px)'

  // One dot per page
  const pageNumbers: number[] = []
  for (let index = 0; index < pageCount; index++) {
    pageNumbers.push(index)
  }

  return (
    <div>
      <div
        ref={cardsAreaRef}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onClickCapture={handleClickCapture}
        onDragStart={(event) => event.preventDefault()}
        className="touch-pan-y overflow-hidden rounded-2xl select-none"
      >
        <ul
          id={trackId}
          className="flex transition-transform duration-700 ease-in-out"
          style={{ gap: CARD_GAP_PX + 'px', transform: 'translateX(' + slideAmount + ')' }}
        >
          {cards.map((card, index) => (
            <li key={index} className="shrink-0" style={{ width: cardWidth }}>
              {card}
            </li>
          ))}
        </ul>
      </div>

      {/* Under the cards: how many there are, the page dots and the arrows */}
      <div className="mt-4 flex items-center gap-4">
        <p className="shrink-0 text-xs font-semibold uppercase tracking-[0.18em] text-white/40 tabular-nums">
          <span className="text-white">{formatTwoDigits(cards.length)}</span> {itemName}
        </p>

        <div className="flex flex-1 items-center gap-2">
          {hasManyPages &&
            pageNumbers.map((index) => (
              <SliderDot
                key={index}
                pageNumber={index + 1}
                isActive={index === pageIndex}
                isPaused={isPaused}
                onSelect={() => setPageIndex(index)}
                onTimeUp={showNextPage}
              />
            ))}
        </div>

        {hasManyPages && (
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={showPreviousPage} aria-label={'Previous ' + itemName} aria-controls={trackId} className={ARROW_BUTTON_CLASSES}>
              <ArrowLeft className="size-4" strokeWidth={2} />
            </button>
            <button type="button" onClick={showNextPage} aria-label={'Next ' + itemName} aria-controls={trackId} className={ARROW_BUTTON_CLASSES}>
              <ArrowRight className="size-4" strokeWidth={2} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
