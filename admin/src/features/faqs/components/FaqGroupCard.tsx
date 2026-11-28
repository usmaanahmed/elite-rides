import { ChevronDown, SquarePen, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { IconButton } from '../../../shared/components/buttons/IconButton'
import { getFaqIcon } from '../constants/faqIcons'
import type { Faq } from '../types/faq'

type FaqGroupCardProps = {
  faq: Faq
  onEdit: (faq: Faq) => void
  onDelete: (faq: Faq) => void
}

// One heading (parent) that opens to show its questions (children).
// Each question opens again to show its answer.
export function FaqGroupCard({ faq, onEdit, onDelete }: FaqGroupCardProps) {
  const [isOpen, setIsOpen] = useState(false)
  // The id of the question whose answer is showing (null = all answers closed)
  const [openQuestionId, setOpenQuestionId] = useState<string | null>(null)

  const Icon = getFaqIcon(faq.icon)

  function toggleQuestion(questionId: string) {
    if (openQuestionId === questionId) {
      setOpenQuestionId(null)
    } else {
      setOpenQuestionId(questionId)
    }
  }

  let chevronRotation = ''
  if (isOpen) {
    chevronRotation = 'rotate-180'
  }

  let questionCountText = `${faq.faqs.length} questions`
  if (faq.faqs.length === 1) {
    questionCountText = '1 question'
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
      {/* Parent row: icon, heading, question count, open arrow, edit and delete */}
      <div className="flex items-center gap-2 pr-2">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          className="flex min-w-0 flex-1 items-center gap-4 p-4 text-left"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
            <Icon className="size-5" strokeWidth={1.8} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-base font-semibold text-ink">{faq.heading}</span>
            <span className="block text-sm text-muted">{questionCountText}</span>
          </span>
          <ChevronDown
            className={`size-5 shrink-0 text-muted transition-transform duration-200 ${chevronRotation}`}
            strokeWidth={2}
          />
        </button>
        <IconButton icon={SquarePen} label="Edit FAQ heading" onClick={() => onEdit(faq)} />
        <IconButton icon={Trash2} label="Delete FAQ heading" onClick={() => onDelete(faq)} />
      </div>

      {/* Children: the questions, indented with a line on the left so they clearly belong to the heading */}
      {isOpen && (
        <div className="border-t border-line bg-surface-muted/40 py-3 pl-9 pr-4 sm:pl-12">
          <ul className="space-y-2 border-l-2 border-accent/30 pl-4 sm:pl-6">
            {faq.faqs.map((item) => {
              const isQuestionOpen = openQuestionId === item.id
              let questionChevronRotation = ''
              if (isQuestionOpen) {
                questionChevronRotation = 'rotate-180'
              }

              return (
                <li key={item.id} className="rounded-xl border border-line bg-surface">
                  <button
                    type="button"
                    onClick={() => toggleQuestion(item.id)}
                    aria-expanded={isQuestionOpen}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                  >
                    <span className="text-sm font-medium text-ink">{item.question}</span>
                    <ChevronDown
                      className={`size-4 shrink-0 text-muted transition-transform duration-200 ${questionChevronRotation}`}
                      strokeWidth={2}
                    />
                  </button>
                  {isQuestionOpen && (
                    <p className="whitespace-pre-line border-t border-line px-4 py-3 text-sm leading-relaxed text-muted">
                      {item.answer}
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
