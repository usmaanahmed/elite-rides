import type { ReactNode } from 'react'
import { usePublicTours } from '../../../../features/tours/hooks/usePublicTours'
import { buildTourLink } from '../../../../features/tours/utils/buildTourLink'
import { getDurationText } from '../../../../features/tours/utils/tourDates'
import { getFileUrl } from '../../../api/apiUrl'
import { TOURS_MENU_INFO } from '../../../constants/navigation'
import { getTourPriceText } from './getTourPriceText'
import { MegaMenuLayout } from './MegaMenuLayout'
import { MenuPhotoCard } from './MenuPhotoCard'
import { MenuSliderContent } from './MenuSliderContent'

type ToursMegaMenuProps = {
  // Closes the menu after a link is clicked
  onLinkClick: () => void
}

// "Tours" mega menu: a slider with one photo card per tour (duration, title, price)
export function ToursMegaMenu({ onLinkClick }: ToursMegaMenuProps) {
  const toursQuery = usePublicTours()

  const cards: ReactNode[] = []
  if (toursQuery.data) {
    for (const tour of toursQuery.data) {
      let imageUrl = ''
      if (tour.imageUrls.length > 0) {
        imageUrl = getFileUrl(tour.imageUrls[0])
      }

      cards.push(
        <MenuPhotoCard
          key={tour.id}
          href={buildTourLink(tour.id)}
          title={tour.title}
          subtitle=""
          eyebrow={getDurationText(tour.durationDays)}
          badge={getTourPriceText(tour)}
          imageUrl={imageUrl}
          fallbackIcon={TOURS_MENU_INFO.icon}
          onLinkClick={onLinkClick}
        />,
      )
    }
  }

  return (
    <MegaMenuLayout info={TOURS_MENU_INFO} onLinkClick={onLinkClick}>
      <MenuSliderContent
        cards={cards}
        isLoading={toursQuery.isPending}
        isError={toursQuery.isError}
        itemName="tours"
        trackId="menu-slider-tours"
      />
    </MegaMenuLayout>
  )
}
