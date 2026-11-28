// Where the slider is: used by the arrow buttons and the progress bar
export type CarouselPosition = {
  // true = there is more than one page, so the arrows and progress bar are shown
  hasOverflow: boolean
  canScrollPrevious: boolean
  canScrollNext: boolean
  // 0 = first page, 1 = last page
  progress: number
  // How much of the row is on screen, e.g. 0.5 = half of the cards are visible
  visibleShare: number
}
