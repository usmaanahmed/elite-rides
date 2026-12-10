import { ArrowUpRight, Mail, Phone } from 'lucide-react'
import type { ReactNode } from 'react'
import { COMPANY } from '../../../shared/constants/company'

// Dark glass card on the thank-you page with the office phone number and email
export function ConfirmationHelpCard() {
  return (
    <article className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6 backdrop-blur sm:p-7">
      <p className="text-base font-semibold text-white">Need to change something?</p>
      <p className="mt-1 text-sm leading-relaxed text-white/55">
        Get in touch with your booking number and our team will help.
      </p>

      <div className="mt-5 space-y-2.5">
        <ContactLink href={COMPANY.phoneLink} label="Call us" icon={<Phone className="size-4" strokeWidth={2} />}>
          {COMPANY.phoneDisplay}
        </ContactLink>
        <ContactLink href={COMPANY.emailLink} label="Email us" icon={<Mail className="size-4" strokeWidth={2} />}>
          {COMPANY.email}
        </ContactLink>
      </div>
    </article>
  )
}

type ContactLinkProps = {
  href: string
  label: string
  icon: ReactNode
  children: ReactNode
}

// One clickable row, e.g. phone icon + "Call us / +44 20 3355 1345"
function ContactLink({ href, label, icon, children }: ContactLinkProps) {
  return (
    <a
      href={href}
      className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 transition hover:border-white/20 hover:bg-white/[0.08]"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent-bright">{icon}</span>
      <span className="min-w-0">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-white/45">{label}</span>
        <span className="block truncate text-sm font-semibold text-white">{children}</span>
      </span>
      <ArrowUpRight
        className="ml-auto size-4 shrink-0 text-white/40 transition group-hover:text-white"
        strokeWidth={2}
      />
    </a>
  )
}
