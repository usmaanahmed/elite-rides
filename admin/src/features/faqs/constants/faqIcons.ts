import {
  Baby,
  Car,
  CircleHelp,
  Clock,
  CreditCard,
  FileText,
  Luggage,
  MapPin,
  Phone,
  Plane,
  Route,
  ShieldCheck,
  Star,
  Ticket,
  Users,
  type LucideIcon,
} from 'lucide-react'

export type FaqIconOption = {
  // The name saved on the server (the website uses the same names)
  name: string
  label: string
  icon: LucideIcon
}

// The icons an admin can pick for a FAQ heading
export const FAQ_ICON_OPTIONS: FaqIconOption[] = [
  { name: 'help', label: 'General', icon: CircleHelp },
  { name: 'booking', label: 'Booking', icon: Ticket },
  { name: 'payment', label: 'Payment', icon: CreditCard },
  { name: 'car', label: 'Cars', icon: Car },
  { name: 'airport', label: 'Airport', icon: Plane },
  { name: 'tour', label: 'Tours', icon: Route },
  { name: 'location', label: 'Location', icon: MapPin },
  { name: 'luggage', label: 'Luggage', icon: Luggage },
  { name: 'safety', label: 'Safety', icon: ShieldCheck },
  { name: 'time', label: 'Time', icon: Clock },
  { name: 'passengers', label: 'Passengers', icon: Users },
  { name: 'children', label: 'Children', icon: Baby },
  { name: 'contact', label: 'Contact', icon: Phone },
  { name: 'documents', label: 'Documents', icon: FileText },
  { name: 'star', label: 'Special', icon: Star },
]

// Finds the icon for a saved name. Falls back to the question mark if the name is unknown.
export function getFaqIcon(name: string): LucideIcon {
  for (const option of FAQ_ICON_OPTIONS) {
    if (option.name === name) {
      return option.icon
    }
  }
  return CircleHelp
}
