import type { LucideIcon } from 'lucide-react'

type MenuBackgroundIconProps = {
  icon: LucideIcon
}

// The section's icon (plane, train, anchor…) drawn very big in the bottom right corner of the mega menu box,
// behind the cards. The box's edge cuts part of it off. A warm glow and two thin circles (like a radar) sit behind it.
// When the mouse moves into the menu (`group-hover/menu`) the icon lifts up, turns straight, grows and gets brighter,
// the circles grow and the dashed one turns.
export function MenuBackgroundIcon({ icon: Icon }: MenuBackgroundIconProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-16 -z-10 grid size-96 place-items-center">
      {/* Warm glow */}
      <div className="absolute inset-12 rounded-full bg-accent/25 opacity-50 blur-3xl transition duration-700 group-hover/menu:scale-125 group-hover/menu:opacity-100" />
      {/* Two thin circles around the icon */}
      <div className="absolute inset-0 rounded-full border border-accent/12 transition duration-700 ease-out group-hover/menu:scale-110 group-hover/menu:border-accent/25" />
      <div className="absolute inset-16 rounded-full border border-dashed border-accent/20 transition duration-1000 ease-out group-hover/menu:rotate-90 group-hover/menu:border-accent/35" />
      {/* The big icon */}
      <Icon
        className="relative size-52 -rotate-12 text-accent/15 transition duration-700 ease-out group-hover/menu:-translate-y-4 group-hover/menu:rotate-0 group-hover/menu:scale-110 group-hover/menu:text-accent/35 group-hover/menu:drop-shadow-[0_0_28px_rgba(252,98,3,0.6)]"
        strokeWidth={1}
      />
    </div>
  )
}
