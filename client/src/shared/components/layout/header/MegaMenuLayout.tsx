import { ArrowRight, Phone } from 'lucide-react'
import type { ReactNode } from 'react'
import { COMPANY } from '../../../constants/company'
import type { MegaMenuInfo } from '../../../types/navigation'
import { MenuBackgroundIcon } from './MenuBackgroundIcon'
import { MenuLink } from './MenuLink'

type MegaMenuLayoutProps = {
  info: MegaMenuInfo
  // Closes the menu after a link is clicked
  onLinkClick: () => void
  // The card slider
  children: ReactNode
}

// Shared layout of every mega menu: the card slider across the full width, and under it the
// "View all" button and the phone number. The section's big icon sits in the background.
// `isolate` keeps the background icon (-z-10) inside this box, above the menu box's own background.
export function MegaMenuLayout({ info, onLinkClick, children }: MegaMenuLayoutProps) {
  return (
    <div className="group/menu relative isolate p-2">
      <MenuBackgroundIcon icon={info.icon} />

      {children}

      <div className="mt-5 flex items-center justify-between gap-4 border-t border-white/8 pt-4">
        <MenuLink
          href={info.viewAllHref}
          onClick={onLinkClick}
          className="group inline-flex h-11 items-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-white shadow-[0_12px_30px_-10px_rgba(252,98,3,0.8)] transition-colors hover:bg-accent-bright"
        >
          {info.viewAllLabel}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2.25} />
        </MenuLink>

        <a
          href={COMPANY.phoneLink}
          className="inline-flex items-center gap-2 text-sm font-medium text-white/60 transition-colors hover:text-white"
        >
          <Phone className="size-4 text-accent" strokeWidth={2} />
          Need help? Call {COMPANY.phoneDisplay}
        </a>
      </div>
    </div>
  )
}
