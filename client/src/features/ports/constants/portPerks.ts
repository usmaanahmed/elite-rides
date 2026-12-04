import { BadgePoundSterling, Ship, UserRoundCheck } from 'lucide-react'
import type { PortPerk } from '../types/port'

// What comes with every port transfer, shown in a row under the port cards
export const PORT_PERKS: PortPerk[] = [
  {
    title: 'Ship tracking',
    description: 'We watch your ship, so your pickup moves with its docking time.',
    icon: Ship,
  },
  {
    title: 'Meet & greet',
    description: 'Add it to your booking and your Elite waits at the port with your name.',
    icon: UserRoundCheck,
  },
  {
    title: 'Fixed fares',
    description: 'One price agreed before you book. No meter, no surprises.',
    icon: BadgePoundSterling,
  },
]
