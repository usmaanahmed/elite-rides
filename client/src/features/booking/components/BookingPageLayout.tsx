import type { ReactNode } from 'react'
import { SiteFooter } from '../../../shared/components/layout/footer/SiteFooter'
import { SiteHeader } from '../../../shared/components/layout/SiteHeader'
import { BookingSteps } from './BookingSteps'

type BookingPageLayoutProps = {
  // Page heading (text, or text with a styled word). Leave out when the page shows its own big heading (e.g. the thank-you page).
  title?: ReactNode
  // Short line under the title (optional)
  subtitle?: string
  // Which booking step this page is (2 = vehicle, 3 = details). Leave out on the thank-you page.
  currentStep?: number
  children: ReactNode
}

// The frame of every booking page: the dark site header, a soft background glow,
// the steps bar, a page title and the site footer
export function BookingPageLayout({ title, subtitle, currentStep, children }: BookingPageLayoutProps) {
  return (
    <div className="relative isolate min-h-svh">
      <BookingBackground />
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6 sm:px-6 lg:px-8">
        {currentStep !== undefined && <BookingSteps currentStep={currentStep} />}
        {title && (
          <div className="mt-8 motion-safe:animate-rise-in">
            <h1 className="text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">{title}</h1>
            {subtitle && (
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/60 sm:text-base">{subtitle}</p>
            )}
          </div>
        )}
        <div className="mt-8">{children}</div>
      </main>
      {/* No "Ready when you are" card here: the visitor is already booking */}
      <SiteFooter showCallToAction={false} />
    </div>
  )
}

// Decorative layers behind the booking pages (same style as the home page hero)
function BookingBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute -right-56 -top-56 size-[640px] rounded-full bg-accent/10 blur-[140px]" />
      <div className="absolute -left-56 top-1/3 size-[560px] rounded-full bg-dusk/10 blur-[140px]" />
      <div className="map-grid absolute inset-0" />
    </div>
  )
}
