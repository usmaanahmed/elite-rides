import type { ReactNode } from 'react'
import { MenuSlider } from './MenuSlider'

type MenuSliderContentProps = {
  cards: ReactNode[]
  isLoading: boolean
  isError: boolean
  // What the cards are called ("airports", "tours")
  itemName: string
  trackId: string
}

// Grey cards shown in place of the slider while the data is loading
function MenuCardsSkeleton() {
  return (
    <div aria-hidden="true" className="grid grid-cols-3 gap-3">
      <div className="aspect-4/3 animate-pulse rounded-2xl bg-white/6" />
      <div className="aspect-4/3 animate-pulse rounded-2xl bg-white/6" />
      <div className="aspect-4/3 animate-pulse rounded-2xl bg-white/6" />
    </div>
  )
}

type MenuNoticeProps = {
  message: string
}

// Short message in place of the slider (loading failed, or nothing to show yet)
function MenuNotice({ message }: MenuNoticeProps) {
  return (
    <div className="grid h-full min-h-52 place-items-center rounded-2xl border border-dashed border-white/10 px-6 text-center text-sm text-white/50">
      {message}
    </div>
  )
}

// Right side of a mega menu: placeholder cards while loading, a message if loading failed
// or there is nothing yet, otherwise the card slider
export function MenuSliderContent({ cards, isLoading, isError, itemName, trackId }: MenuSliderContentProps) {
  if (isLoading) {
    return <MenuCardsSkeleton />
  }

  if (isError) {
    return <MenuNotice message={"We couldn't load the " + itemName + ' just now. Please try again in a moment.'} />
  }

  if (cards.length === 0) {
    return <MenuNotice message={'New ' + itemName + ' are coming soon.'} />
  }

  return <MenuSlider cards={cards} itemName={itemName} trackId={trackId} />
}
