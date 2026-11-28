import { useEffect, useRef, useState, type ReactNode } from 'react'
import { usePagedCarousel } from '../hooks/usePagedCarousel'
import type { CarouselPosition } from '../types/fleet'
import { FleetCarouselControls } from './FleetCarouselControls'

// Space between two cards in pixels
const CARD_GAP_PX = 20

// How far (px) a finger or mouse must move sideways to count as a swipe
const SWIPE_DISTANCE_PX = 50

// Touchpad: smallest sideways scroll that counts, and how long to wait before the next page change
const WHEEL_MIN_DISTANCE = 4
const WHEEL_COOLDOWN_MS = 700

type PagedSliderProps = {
  // One element per card (e.g. <FleetCard />, <TourCard />)
  cards: ReactNode[]
  // What the cards are called ("vehicles", "tours"), shown under the slider
  itemName: string
  // Unique id of the slider, so two sliders on the same page don't clash
  trackId: string
  // Name read out by screen readers, e.g. "Our vehicles"
  label: string
}

// Slider used for every card row on the website (fleet, tours, ports, stations).
// Shows one page of cards at a time (4 on desktop). Every few seconds the next page slides in,
// and after the last page it starts again from the first cards. Visitors can also use the
// arrow buttons. It waits while the mouse is over it.
export function PagedSlider({ cards, itemName, trackId, label }: PagedSliderProps) {
  const [isMouseOver, setIsMouseOver] = useState<boolean>(false)
  const { cardsPerPage, pageIndex, pageCount, showNextPage, showPreviousPage } = usePagedCarousel(
    cards.length,
    isMouseOver,
  )

  const rootRef = useRef<HTMLDivElement>(null)
  // Where the finger / mouse went down (null = nothing is pressed right now)
  const dragStartX = useRef<number | null>(null)
  // true = the last press was a swipe, so the click that follows must not open a card link
  const wasSwipe = useRef<boolean>(false)
  // Time (ms) before which the touchpad may not change the page again (it keeps sending "inertia" events)
  const wheelBlockedUntil = useRef<number>(0)

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>): void {
    dragStartX.current = event.clientX
    wasSwipe.current = false
  }

  // Finger / mouse released: a long enough sideways move changes the page
  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>): void {
    if (dragStartX.current === null) {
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
  function handleClickCapture(event: React.MouseEvent<HTMLDivElement>): void {
    if (wasSwipe.current) {
      event.preventDefault()
      event.stopPropagation()
      wasSwipe.current = false
    }
  }

  // Touchpad / mouse wheel: a sideways scroll changes the page.
  // Added by hand (not onWheel) because React's onWheel can't stop the browser's own
  // sideways gesture (like "back" on a laptop touchpad).
  useEffect(() => {
    const root = rootRef.current
    if (!root) {
      return
    }

    function handleWheel(event: WheelEvent): void {
      const isSideways = Math.abs(event.deltaX) > Math.abs(event.deltaY)
      if (!isSideways) {
        // Normal up / down scrolling: let the page scroll
        return
      }
      event.preventDefault()

      const now = performance.now()
      if (now < wheelBlockedUntil.current || Math.abs(event.deltaX) < WHEEL_MIN_DISTANCE) {
        return
      }
      wheelBlockedUntil.current = now + WHEEL_COOLDOWN_MS

      if (event.deltaX > 0) {
        showNextPage()
      } else {
        showPreviousPage()
      }
    }

    root.addEventListener('wheel', handleWheel, { passive: false })
    return () => root.removeEventListener('wheel', handleWheel)
  }, [showNextPage, showPreviousPage])

  // Width of one card so that exactly `cardsPerPage` cards (and their gaps) fill the row
  const totalGapPx = CARD_GAP_PX * (cardsPerPage - 1)
  const cardWidth = 'calc((100% - ' + totalGapPx + 'px) / ' + cardsPerPage + ')'

  // Slide the whole strip to the left by one full row width per page
  // (the gap is added so the next page lines up exactly)
  const slideAmount = 'calc(' + pageIndex * -100 + '% - ' + pageIndex * CARD_GAP_PX + 'px)'

  // Feeds the shared controls (count + progress bar + arrows). Arrows always work because the slider loops.
  let progress = 0
  if (pageCount > 1) {
    progress = pageIndex / (pageCount - 1)
  }
  const position: CarouselPosition = {
    hasOverflow: pageCount > 1,
    canScrollPrevious: true,
    canScrollNext: true,
    progress: progress,
    visibleShare: 1 / pageCount,
  }

  return (
    <div
      ref={rootRef}
      onMouseEnter={() => setIsMouseOver(true)}
      onMouseLeave={() => setIsMouseOver(false)}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onClickCapture={handleClickCapture}
      onDragStart={(event) => event.preventDefault()}
      className="touch-pan-y overscroll-x-contain"
    >
      {/*
        The page-width box clips the strip so only the current page shows.
        `py-14 -my-14` adds room for the card shadow, the card rising on hover and the glow,
        without adding space on the page. `px-*` matches the page content on the sides.
      */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="-my-14 overflow-x-clip py-14">
          <ul
            id={trackId}
            aria-label={label}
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
      </div>

      {position.hasOverflow && (
        <FleetCarouselControls
          itemCount={cards.length}
          itemName={itemName}
          trackId={trackId}
          position={position}
          onPrevious={showPreviousPage}
          onNext={showNextPage}
        />
      )}
    </div>
  )
}
