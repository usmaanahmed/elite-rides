import { SiteHeader } from '../../../shared/components/layout/SiteHeader'
import { BookingWidget } from '../../booking/components/BookingWidget'
import { AirportStrip } from './AirportStrip'
import { DiscountTag } from './DiscountTag'
import { HeroBackground } from './HeroBackground'
import { HeroContent } from './HeroContent'

// First screen of the website: header, headline on the left, booking card on the right,
// airports strip at the bottom. On phones the booking card moves under the headline,
// and the spacing is tight so the whole hero fits on one phone screen (no scrolling).
// `isolate` keeps the background layers (-z-10) inside this section.
// On laptops the hero fills the screen (`lg:min-h-svh`). On short laptop screens the `short:` classes
// here and in the hero parts use less spacing, so the airports strip still shows at the bottom.
export function HeroSection() {
  return (
    <section className="relative isolate flex flex-col overflow-hidden max-sm:min-h-svh lg:min-h-svh">
      <HeroBackground />
      <SiteHeader />

      <div className="mx-auto grid w-full max-w-[1440px] flex-1 items-center max-sm:content-start gap-12 px-4 pb-4 pt-0 sm:gap-12 sm:px-6 sm:pb-16 sm:pt-8 lg:grid-cols-[1fr_420px] lg:gap-14 lg:px-8 lg:pb-20 lg:pt-10 xl:grid-cols-[1fr_460px] xl:gap-24 short:pb-6 short:pt-2">
        <HeroContent />

        {/* Right column: booking card, with the New Year discount badge floating to its left.
            The tag is `absolute`, so it takes no space: the card stays where it was and the hero does not grow.
            It only shows on wide screens (xl), where there is empty space between the text and the card. */}
        <div className="relative">
          <div className="absolute right-full top-6 z-10 mr-4 hidden -rotate-8 xl:block short:top-2">
            <DiscountTag />
          </div>
          {/* Phones only: a small tag sitting on the top right corner of the booking card */}
          <div className="pointer-events-none absolute bottom-[calc(100%-2.5rem)] -right-1 z-10 rotate-6 sm:hidden">
            <DiscountTag />
          </div>
          <BookingWidget />
        </div>
      </div>

      <AirportStrip />
    </section>
  )
}
