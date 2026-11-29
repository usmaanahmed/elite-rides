import { CircleHelp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { SectionNotice } from '../../../shared/components/feedback/SectionNotice'
import { SiteFooter } from '../../../shared/components/layout/footer/SiteFooter'
import { SiteHeader } from '../../../shared/components/layout/SiteHeader'
import { COMPANY } from '../../../shared/constants/company'
import { AirportDetailsSkeleton } from '../../airports/components/details/AirportDetailsSkeleton'
import { FaqGroup } from '../components/FaqGroup'
import { FaqHeadingsSidebar } from '../components/FaqHeadingsSidebar'
import { usePublicFaqs } from '../hooks/usePublicFaqs'
import type { PublicFaq } from '../types/faq'

// The FAQs page (/faqs): every heading with all its questions
export function FaqsPage() {
  const faqsQuery = usePublicFaqs()
  // The id of the question that is open right now (null = all closed)
  const [openFaqId, setOpenFaqId] = useState<string | null>(null)
  // The id of the heading selected in the sidebar (null = the first heading)
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null)

  // Start at the top of the page, and set the browser tab title
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    const previousTitle = document.title
    document.title = `FAQs | ${COMPANY.name}`
    return () => {
      document.title = previousTitle
    }
  }, [])

  // The heading chosen in the sidebar. If nothing is chosen yet, the first heading is used.
  let selectedGroup: PublicFaq | undefined = undefined
  if (faqsQuery.data) {
    selectedGroup = faqsQuery.data.find((group) => group.id === selectedGroupId)
    if (!selectedGroup) {
      selectedGroup = faqsQuery.data[0]
    }
  }

  // Show another heading's questions (and close any open question)
  function selectGroup(groupId: string): void {
    setSelectedGroupId(groupId)
    setOpenFaqId(null)
  }

  function toggleFaq(faqId: string): void {
    if (openFaqId === faqId) {
      setOpenFaqId(null)
    } else {
      setOpenFaqId(faqId)
    }
  }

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
          FAQs
        </p>
        <h1 className="mt-5 text-4xl font-semibold leading-[1.02] tracking-[-0.04em] text-white sm:text-6xl">
          Questions, answered.
        </h1>

        <div className="mt-12 lg:mt-16">
          {faqsQuery.isPending && <AirportDetailsSkeleton />}
          {faqsQuery.isError && (
            <SectionNotice
              icon={CircleHelp}
              title="We couldn't load the FAQs just now"
              message="Please try again in a moment."
              onRetry={() => faqsQuery.refetch()}
            />
          )}
          {faqsQuery.isSuccess && selectedGroup && (
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16">
              {/* Left: only the questions of the selected heading */}
              <div className="max-w-4xl">
                <FaqGroup key={selectedGroup.id} group={selectedGroup} openFaqId={openFaqId} onToggleFaq={toggleFaq} />
              </div>
              {/* Right: all headings, click one to see its questions */}
              <FaqHeadingsSidebar
                groups={faqsQuery.data}
                selectedGroupId={selectedGroup.id}
                onSelectGroup={selectGroup}
              />
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
