import type { ReactNode } from 'react'

type MegaMenuPanelProps = {
  // HTML id, so the menu button can point to it (aria-controls)
  id: string
  // Name read out by screen readers, e.g. "Transfers"
  label: string
  children: ReactNode
}

// The floating box that opens under the header and holds a mega menu.
// Its background is solid (not see-through), so the hero image and text behind it don't show through.
// It spans the full width of the glass header bar (the bar's `backdrop-blur` makes it the box's
// positioning parent, so `inset-x-0` = same width as the bar). The `pt-3` is an invisible bridge,
// so the mouse can move from the menu button down into the box without it closing.
export function MegaMenuPanel({ id, label, children }: MegaMenuPanelProps) {
  return (
    <div id={id} className="absolute inset-x-0 top-full z-40 pt-3">
      <div
        role="region"
        aria-label={label}
        className="relative origin-top overflow-hidden rounded-[28px] border border-white/10 bg-night-raised p-3 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.95)] motion-safe:animate-menu-in"
      >
        {/* Thin orange glow along the top edge and a soft light in the corner */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-24 top-0 h-px bg-linear-to-r from-transparent via-accent/70 to-transparent" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-40 size-96 rounded-full bg-accent/10 blur-[110px]" />
        <div className="relative">{children}</div>
      </div>
    </div>
  )
}
