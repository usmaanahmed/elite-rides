import { FileText } from 'lucide-react'
import { useEffect } from 'react'
import { SectionNotice } from '../../../shared/components/feedback/SectionNotice'
import { SiteFooter } from '../../../shared/components/layout/footer/SiteFooter'
import { SiteHeader } from '../../../shared/components/layout/SiteHeader'
import { COMPANY } from '../../../shared/constants/company'
import { AirportDetailsSkeleton } from '../../airports/components/details/AirportDetailsSkeleton'
import { usePublicPrivacyPolicy } from '../hooks/usePublicPrivacyPolicy'

// The Privacy Policy page (/privacy-policy): every section with its heading and text
export function PrivacyPolicyPage() {
  const privacyPolicyQuery = usePublicPrivacyPolicy()

  // Start at the top of the page, and set the browser tab title
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    const previousTitle = document.title
    document.title = `Privacy Policy | ${COMPANY.name}`
    return () => {
      document.title = previousTitle
    }
  }, [])

  return (
    <div className="relative isolate min-h-svh overflow-x-clip">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -right-56 -top-56 size-[680px] rounded-full bg-accent/12 blur-[150px]" />
        <div className="map-grid absolute inset-x-0 top-0 h-[700px]" />
      </div>
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1440px] px-4 pb-24 pt-10 sm:px-6 lg:px-8 lg:pb-32">
        <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-bright">
          <span className="h-px w-8 bg-accent" />
          Legal
        </p>
        <h1 className="mt-5 text-4xl font-semibold leading-[1.02] tracking-[-0.04em] text-white sm:text-6xl">
          Privacy Policy
        </h1>

        <div className="mt-12 max-w-3xl lg:mt-16">
          {privacyPolicyQuery.isPending && <AirportDetailsSkeleton />}

          {privacyPolicyQuery.isError && (
            <SectionNotice
              icon={FileText}
              title="We couldn't load the Privacy Policy just now"
              message="Please try again in a moment."
              onRetry={() => privacyPolicyQuery.refetch()}
            />
          )}

          {privacyPolicyQuery.isSuccess && privacyPolicyQuery.data.sections.length === 0 && (
            <SectionNotice
              icon={FileText}
              title="Privacy Policy are coming soon"
              message="Please check back in a little while."
            />
          )}

          {privacyPolicyQuery.isSuccess && (
            <div className="space-y-14">
              {privacyPolicyQuery.data.sections.map((section, index) => (
                <section key={section.id}>
                  <h2 className="text-2xl font-semibold tracking-[-0.02em] text-white sm:text-3xl">
                    {index + 1}. {section.heading}
                  </h2>
                  {/* The text is HTML from the admin's editor. The server cleans it before saving, so it is safe to show. */}
                  <div className="blog-content mt-5" dangerouslySetInnerHTML={{ __html: section.content }} />
                </section>
              ))}
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
