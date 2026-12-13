import type { ReactNode } from 'react'
import { usePublicCities } from '../../../../features/cities/hooks/usePublicCities'
import { buildAllCitiesLink } from '../../../../features/cities/utils/buildCityLink'
import { getFileUrl } from '../../../api/apiUrl'
import { CITIES_MENU_INFO } from '../../../constants/navigation'
import { MegaMenuLayout } from './MegaMenuLayout'
import { MenuPhotoCard } from './MenuPhotoCard'
import { MenuSliderContent } from './MenuSliderContent'

type CitiesMegaMenuProps = {
  // Closes the menu after a link is clicked
  onLinkClick: () => void
}

// "Cities" mega menu: a slider with one photo card per city (name, address, number of routes)
export function CitiesMegaMenu({ onLinkClick }: CitiesMegaMenuProps) {
  const citiesQuery = usePublicCities()

  const cards: ReactNode[] = []
  if (citiesQuery.data) {
    for (const city of citiesQuery.data) {
      let imageUrl = ''
      if (city.imageUrls.length > 0) {
        imageUrl = getFileUrl(city.imageUrls[0])
      }

      cards.push(
        <MenuPhotoCard
          key={city.id}
          href={buildAllCitiesLink(city.id)}
          title={city.name}
          subtitle={city.address}
          eyebrow={city.routes.length + ' routes'}
          badge=""
          imageUrl={imageUrl}
          fallbackIcon={CITIES_MENU_INFO.icon}
          onLinkClick={onLinkClick}
        />,
      )
    }
  }

  return (
    <MegaMenuLayout info={CITIES_MENU_INFO} onLinkClick={onLinkClick}>
      <MenuSliderContent
        cards={cards}
        isLoading={citiesQuery.isPending}
        isError={citiesQuery.isError}
        itemName="cities"
        trackId="menu-slider-cities"
      />
    </MegaMenuLayout>
  )
}
