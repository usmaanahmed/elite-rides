import { Mail, Phone, UserRound, type LucideIcon } from 'lucide-react'
import type { Booking } from '../types/booking'
import { BookingSection } from './BookingSection'
import { PassengerAvatar } from './PassengerAvatar'

type BookingPassengerSectionProps = {
  booking: Booking
}

type ContactLinkProps = {
  href: string
  icon: LucideIcon
  text: string
}

// A clickable email address or phone number with an icon in front
function ContactLink({ href, icon: Icon, text }: ContactLinkProps) {
  return (
    <a
      href={href}
      className="-mx-2 flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-ink transition-colors hover:bg-nav-hover hover:text-accent-ink"
    >
      <Icon className="size-4 shrink-0 text-muted" strokeWidth={2} />
      <span className="truncate">{text}</span>
    </a>
  )
}

// The customer's name, email and phone. Clicking the email or phone opens the mail or phone app.
export function BookingPassengerSection({ booking }: BookingPassengerSectionProps) {
  const customer = booking.customer
  // Phone links don't like spaces, e.g. "+44 7700 900123" → "+447700900123"
  const phoneForLink = customer.phone.replace(/\s/g, '')

  return (
    <BookingSection title="Passenger" icon={UserRound}>
      <div className="flex items-center gap-3">
        <PassengerAvatar name={customer.name} size="large" />
        <div className="min-w-0">
          <p className="truncate text-base font-semibold text-ink">{customer.name}</p>
          <p className="text-xs text-muted">Customer</p>
        </div>
      </div>

      <div className="mt-4 space-y-0.5">
        <ContactLink href={`mailto:${customer.email}`} icon={Mail} text={customer.email} />
        <ContactLink href={`tel:${phoneForLink}`} icon={Phone} text={customer.phone} />
      </div>
    </BookingSection>
  )
}
