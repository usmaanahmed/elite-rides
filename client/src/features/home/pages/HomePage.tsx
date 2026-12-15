import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { SiteFooter } from '../../../shared/components/layout/footer/SiteFooter'
import { AirportsSection } from '../../airports/components/AirportsSection'
import { CitiesSection } from '../../cities/components/CitiesSection'
import { BlogsSection } from '../../blogs/components/BlogsSection'
import { EventsSection } from '../../events/components/EventsSection'
import { FaqSection } from '../../faqs/components/FaqSection'
import { FleetSection } from '../../fleet/components/FleetSection'
import { PaymentsSection } from '../../payments/components/PaymentsSection'
import { PartnersSection } from '../../partners/components/PartnersSection'
import { PortsSection } from '../../ports/components/PortsSection'
import { ReviewsSection } from '../../reviews/components/ReviewsSection'
import { StationsSection } from '../../stations/components/StationsSection'
import { FixedPriceToursSection, ToursSection } from '../../tours/components/ToursSection'
import { HeroSection } from '../components/HeroSection'

// Home page of the website: hero, the fleet, the airports, then the stations, the ports, and the footer at the end.
// More sections (services…) will go above the footer.
export function HomePage() {
  const location = useLocation()

  // Links like "/#quote" (e.g. "Change journey") scroll to that part of the page
  useEffect(() => {
    if (location.hash === '') {
      return
    }
    const section = document.getElementById(location.hash.slice(1))
    if (section) {
      section.scrollIntoView()
    }
  }, [location.hash])

  return (
    <>
      <main>
        <HeroSection />
        <FleetSection />
        <AirportsSection />
        <StationsSection />
        <PortsSection />
        <CitiesSection />
        <ToursSection />
        <FixedPriceToursSection />
        <EventsSection />
        <BlogsSection />
        <ReviewsSection platform="google" />
        <ReviewsSection platform="tripadvisor" />
        <ReviewsSection platform="trustpilot" />
        <FaqSection />
        <PartnersSection />
        <PaymentsSection />
      </main>
      <SiteFooter />
    </>
  )
}
