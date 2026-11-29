import { BadgePoundSterling, Car, Gem, Plane, PlaneLanding, ShieldCheck } from 'lucide-react'
import type { Airport, FestiveFeature, HeroHighlight } from '../types/hero'

// Discount code shown on the "10% Discount" tag in the hero
export const FESTIVE_PROMO_CODE = 'Christmas1'

// Services shown in the Christmas & New Year offer banner
export const FESTIVE_FEATURES: FestiveFeature[] = [
  { title: 'Airport Transfers', icon: Plane },
  { title: 'Executive Travel', icon: Car },
  { title: 'Reliable Service', icon: ShieldCheck },
  { title: 'Luxury Vehicles', icon: Gem },
]

// Selling points shown under the hero buttons
export const HERO_HIGHLIGHTS: HeroHighlight[] = [
  {
    title: 'Licensed Cabs',
    description: 'Vetted, professional and discreet',
    icon: ShieldCheck,
  },
  {
    title: 'Fixed fares',
    description: 'Know your price before you book',
    icon: BadgePoundSterling,
  },
  {
    title: 'Flight tracking',
    description: 'Pickup timed to your landing',
    icon: PlaneLanding,
  },
]

// Airports listed in the strip at the bottom of the hero
export const AIRPORTS: Airport[] = [
  { name: 'Heathrow', code: 'LHR' },
  { name: 'Gatwick', code: 'LGW' },
  { name: 'Stansted', code: 'STN' },
  { name: 'Luton', code: 'LTN' },
  { name: 'London City', code: 'LCY' },
  { name: 'Southend', code: 'SEN' },
]
