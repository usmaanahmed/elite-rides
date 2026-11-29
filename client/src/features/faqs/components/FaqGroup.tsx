import { getFaqIcon } from '../constants/faqIcons'
import type { PublicFaq } from '../types/faq'
import { FaqItem } from './FaqItem'

type FaqGroupProps = {
  group: PublicFaq
  // The id of the question that is open right now (null = all closed)
  openFaqId: string | null
  onToggleFaq: (faqId: string) => void
  // How many questions to show (used on the home page). Leave it out to show all of them.
  maxQuestions?: number
}

// One heading with its icon, and its questions (all of them, or only the first few)
export function FaqGroup({ group, openFaqId, onToggleFaq, maxQuestions }: FaqGroupProps) {
  const Icon = getFaqIcon(group.icon)
  const faqsToShow = maxQuestions ? group.faqs.slice(0, maxQuestions) : group.faqs

  return (
    <section aria-labelledby={`faq-group-${group.id}`}>
      <div className="flex items-center gap-4">
        <span
          aria-hidden="true"
          className="grid size-12 shrink-0 place-items-center rounded-2xl border border-accent/30 bg-accent/10 text-accent-bright"
        >
          <Icon className="size-6" strokeWidth={1.7} />
        </span>
        <h3 id={`faq-group-${group.id}`} className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
          {group.heading}
        </h3>
        <span aria-hidden="true" className="h-px flex-1 bg-linear-to-r from-white/15 to-transparent" />
      </div>

      {/* The questions sit under the heading, with a thin orange line on the left joining them to it */}
      <div className="ml-6 mt-4 space-y-3 border-l border-accent/25 pl-5 sm:pl-7">
        {faqsToShow.map((faq) => (
          <FaqItem key={faq.id} faq={faq} isOpen={openFaqId === faq.id} onToggle={() => onToggleFaq(faq.id)} />
        ))}
      </div>
    </section>
  )
}
