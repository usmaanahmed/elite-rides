import { CarFront, ClipboardList, PlaneLanding } from 'lucide-react'
import type { AirportRouteStep } from '../types/airport'

// "How it works" on the airport route page: the three steps of booking a transfer
export const AIRPORT_ROUTE_STEPS: AirportRouteStep[] = [
  {
    title: 'Choose your vehicle',
    description: 'Pick the car that fits your group and luggage. The price you see is the price you pay.',
    icon: CarFront,
  },
  {
    title: 'Add your trip details',
    description: 'Enter your date, pickup time, drop-off address and contact details in a couple of minutes.',
    icon: ClipboardList,
  },
  {
    title: 'Meet your driver',
    description: 'We track your flight, so your driver is ready for you when you land.',
    icon: PlaneLanding,
  },
]
