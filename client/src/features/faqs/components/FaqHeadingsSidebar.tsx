import { getFaqIcon } from '../constants/faqIcons'
import type { PublicFaq } from '../types/faq'

type FaqHeadingsSidebarProps = {
  groups: PublicFaq[]
  // The id of the heading that is selected right now
  selectedGroupId: string
  onSelectGroup: (groupId: string) => void
}

// The list of FAQ headings shown on the right side (fixed while the page scrolls on wide screens)
export function FaqHeadingsSidebar({ groups, selectedGroupId, onSelectGroup }: FaqHeadingsSidebarProps) {
  return (
    <nav aria-label="FAQ headings" className="lg:sticky lg:top-28 lg:self-start">
      <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-white/50">Headings</p>
      {/* Fixed height: if there are many headings, this list scrolls on its own */}
      {/* Slim rounded scrollbar in the orange theme colour (Chrome/Edge/Safari first, Firefox below) */}
      <ul
        className="max-h-[60vh] space-y-2 overflow-y-auto pr-3 lg:max-h-[calc(100svh-14rem)]
          [&::-webkit-scrollbar]:w-1.5
          [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-white/5
          [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-linear-to-b
          [&::-webkit-scrollbar-thumb]:from-accent-bright [&::-webkit-scrollbar-thumb]:to-accent
          [&::-webkit-scrollbar-thumb:hover]:from-accent-bright [&::-webkit-scrollbar-thumb:hover]:to-accent-bright
          supports-[(-moz-appearance:none)]:[scrollbar-color:var(--accent)_transparent]
          supports-[(-moz-appearance:none)]:[scrollbar-width:thin]"
      >
        {groups.map((group) => {
          const Icon = getFaqIcon(group.icon)
          const isSelected = group.id === selectedGroupId

          let buttonClasses = 'border-white/10 text-white/70 hover:bg-white/5'
          if (isSelected) {
            buttonClasses = 'border-accent/40 bg-accent/10 text-white'
          }

          return (
            <li key={group.id}>
              <button
                type="button"
                onClick={() => onSelectGroup(group.id)}
                aria-current={isSelected ? 'true' : undefined}
                className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition-colors ${buttonClasses}`}
              >
                <Icon aria-hidden="true" className="size-5 shrink-0 text-accent-bright" strokeWidth={1.7} />
                {group.heading}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
