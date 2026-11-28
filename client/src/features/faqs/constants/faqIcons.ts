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

// The icon names saved from the admin panel, and the icon each one shows
const FAQ_ICONS: Record<string, LucideIcon> = {
  help: CircleHelp,
  booking: Ticket,
  payment: CreditCard,
  car: Car,
  airport: Plane,
  tour: Route,
  location: MapPin,
  luggage: Luggage,
  safety: ShieldCheck,
  time: Clock,
  passengers: Users,
  children: Baby,
  contact: Phone,
  documents: FileText,
  star: Star,
}

// Finds the icon for a saved name. Falls back to the question mark if the name is unknown.
export function getFaqIcon(name: string): LucideIcon {
  const icon = FAQ_ICONS[name]
  if (icon) {
    return icon
  }
  return CircleHelp
}
