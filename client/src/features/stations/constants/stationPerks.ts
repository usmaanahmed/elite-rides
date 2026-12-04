import { BadgePoundSterling, TrainFront, UserRoundCheck } from 'lucide-react'
import type { StationPerk } from '../types/station'

// What comes with every station transfer, shown in a row under the station cards
export const STATION_PERKS: StationPerk[] = [
  {
    title: 'Train tracking',
    description: 'We watch your train, so your pickup moves with its arrival time.',
    icon: TrainFront,
  },
  {
    title: 'Meet & greet',
    description: 'Add it to your booking and your Elite waits at the station with your name.',
    icon: UserRoundCheck,
  },
  {
    title: 'Fixed fares',
    description: 'One price agreed before you book. No meter, no surprises.',
    icon: BadgePoundSterling,
  },
]
