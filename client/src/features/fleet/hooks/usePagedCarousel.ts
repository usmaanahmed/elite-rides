import { useEffect, useState } from 'react'

// How long one page of cards stays on screen before the next page slides in
const PAGE_CHANGE_DELAY_MS = 5000

// How many cards show at once, depending on the screen width:
// phones = 1, small tablets = 2, tablets = 3, desktops = 4
function getCardsPerPage(): number {
  const width = window.innerWidth
  if (width >= 1024) {
    return 4
  }
  if (width >= 768) {
    return 3
  }
  if (width >= 640) {
    return 2
  }
  return 1
}

// Fleet carousel logic: shows one "page" of cards at a time (4 on desktop), moves to the next
// page by itself every few seconds, and after the last page starts again from the first.
// It waits while the visitor has the mouse over the carousel (`isPaused`).
export function usePagedCarousel(cardCount: number, isPaused: boolean) {
  const [cardsPerPage, setCardsPerPage] = useState<number>(getCardsPerPage())
  const [pageIndex, setPageIndex] = useState<number>(0)

  const pageCount = Math.ceil(cardCount / cardsPerPage)

  // Count cards per page again when the window is resized or the phone is rotated
  useEffect(() => {
    function handleResize(): void {
      setCardsPerPage(getCardsPerPage())
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Make sure we never point at a page that no longer exists (e.g. after a resize)
  useEffect(() => {
    if (pageIndex > pageCount - 1) {
      setPageIndex(0)
    }
  }, [pageIndex, pageCount])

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

  // Automatic sliding. The timer starts again after every page change, so a click on
  // the arrows also gives the visitor a full 5 seconds on the new page.
  useEffect(() => {
    if (isPaused || pageCount <= 1) {
      return
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    const timerId = window.setTimeout(showNextPage, PAGE_CHANGE_DELAY_MS)
    return () => window.clearTimeout(timerId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageIndex, pageCount, isPaused])

  return { cardsPerPage, pageIndex, pageCount, showNextPage, showPreviousPage }
}
