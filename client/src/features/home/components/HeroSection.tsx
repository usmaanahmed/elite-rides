import { SiteHeader } from '../../../shared/components/layout/SiteHeader'
import { BookingWidget } from '../../booking/components/BookingWidget'
import { AirportStrip } from './AirportStrip'
import { DiscountTag } from './DiscountTag'
import { HeroBackground } from './HeroBackground'
import { HeroContent } from './HeroContent'

// First screen of the website: header, headline on the left, booking card on the right,
// airports strip at the bottom. On phones the booking card moves under the headline.
// `isolate` keeps the background layers (-z-10) inside this section.
// On laptops the hero fills the screen (`lg:min-h-svh`). On short laptop screens the `short:` classes
// here and in the hero parts use less spacing, so the airports strip still shows at the bottom.
export function HeroSection() {
  return (
    <section className="relative isolate flex flex-col overflow-hidden lg:min-h-svh">
      <HeroBackground />
      <SiteHeader />

      <div className="mx-auto grid w-full max-w-[1440px] flex-1 items-center gap-12 px-4 pb-16 pt-8 sm:px-6 lg:grid-cols-[1fr_420px] lg:gap-14 lg:px-8 lg:pb-20 lg:pt-10 xl:grid-cols-[1fr_460px] xl:gap-24 short:pb-6 short:pt-2">
        <HeroContent />

        {/* Right column: booking card, with the festive discount tag floating to its left.
            The tag is `absolute`, so it takes no space: the card stays where it was and the hero does not grow.
            It only shows on wide screens (xl), where there is empty space between the text and the card. */}
        <div className="relative">
          <div className="absolute right-full top-6 z-10 mr-4 hidden -rotate-8 xl:block short:top-2">
            <DiscountTag />
          </div>
          <BookingWidget />
        </div>
      </div>

      <AirportStrip />
    </section>
  )
}
