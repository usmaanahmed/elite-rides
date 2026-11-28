import { useState, type ReactNode } from 'react'
import { usePagedCarousel } from '../hooks/usePagedCarousel'
import type { CarouselPosition } from '../types/fleet'
import { FleetCarouselControls } from './FleetCarouselControls'

// Space between two cards in pixels
const CARD_GAP_PX = 20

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
    <div onMouseEnter={() => setIsMouseOver(true)} onMouseLeave={() => setIsMouseOver(false)}>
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
