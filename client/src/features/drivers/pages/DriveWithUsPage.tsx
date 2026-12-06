import { Handshake, ShieldCheck, Trophy } from 'lucide-react'
import { useEffect } from 'react'
import { SiteFooter } from '../../../shared/components/layout/footer/SiteFooter'
import { SiteHeader } from '../../../shared/components/layout/SiteHeader'
import { COMPANY } from '../../../shared/constants/company'
import { DriverApplicationWizard } from '../components/DriverApplicationWizard'

// The benefits listed under the heading
const BENEFITS = [
  { label: 'Professional Support', icon: ShieldCheck },
  { label: 'Flexible Work', icon: Handshake },
  { label: 'Competitive Earnings', icon: Trophy },
]

// The "Drive with us" page (/drive-with-us): a driver fills in their details and they are saved for the office
export function DriveWithUsPage() {
  // Start at the top of the page, and set the browser tab title
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    const previousTitle = document.title
    document.title = `Drive With Us | ${COMPANY.name}`
    return () => {
      document.title = previousTitle
    }
  }, [])

  return (
    <div className="relative isolate min-h-svh overflow-x-clip">
      {/* Background: the London photo fills the page (car and Big Ben stay at the bottom-left),
          with dark fades on top so the heading, steps and form stay easy to read */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-[url('/drive-with-us.png')] bg-cover bg-[left_bottom] bg-no-repeat lg:bg-[25%_bottom]" />
        {/* Dark at the top (for the header and heading) and darker on the right (behind the form) */}
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(10,11,14,0.92)_0%,rgba(10,11,14,0.55)_35%,rgba(10,11,14,0.35)_70%,rgba(10,11,14,0.85)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(10,11,14,0.25)_0%,rgba(10,11,14,0.6)_45%,rgba(10,11,14,0.9)_100%)]" />
      </div>
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1200px] px-4 pb-24 pt-10 sm:px-6 lg:px-8 lg:pb-32">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-14">
          {/* Left: heading and benefits */}
          <section>
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-bright">
              <span className="h-px w-8 bg-accent" />
              Drivers Portal
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-white sm:text-5xl">
              Join {COMPANY.name} as a <span className="text-accent">Driver</span>
            </h1>
            <p className="mt-6 text-base text-white/80">
              Submit your details and upload the required documents so you can be registered with {COMPANY.name}.
            </p>
            <ul className="mt-8 space-y-4">
              {BENEFITS.map((benefit) => (
                <li key={benefit.label} className="flex items-center gap-4 text-white">
                  <span className="flex size-10 items-center justify-center rounded-full border border-accent text-accent">
                    <benefit.icon className="size-5" />
                  </span>
                  {benefit.label}
                </li>
              ))}
            </ul>
          </section>

          {/* Right: steps and the form (or the thank-you message) */}
          <section>
            <DriverApplicationWizard />
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
