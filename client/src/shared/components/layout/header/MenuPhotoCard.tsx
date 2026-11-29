import type { LucideIcon } from 'lucide-react'
import { MenuLink } from './MenuLink'

type MenuPhotoCardProps = {
  href: string
  title: string
  // Small grey line under the title, e.g. the address. '' = none.
  subtitle: string
  // Small orange line above the title, e.g. "3 days". '' = none.
  eyebrow: string
  // Price pill in the top right corner, e.g. "From £59.00". '' = none.
  badge: string
  // Full photo URL (use getFileUrl). '' = no photo yet, a dark map-style panel with the icon is shown instead.
  imageUrl: string
  fallbackIcon: LucideIcon
  // Closes the menu after the card is clicked
  onLinkClick: () => void
}

type MenuCardPhotoProps = {
  imageUrl: string
  fallbackIcon: LucideIcon
}

// Background of the card: the photo, or (no photo yet) a dark map-style panel with the section icon
// drawn big, with a soft orange glow. On hover the icon lifts, grows and turns orange.
function MenuCardPhoto({ imageUrl, fallbackIcon: FallbackIcon }: MenuCardPhotoProps) {
  if (imageUrl === '') {
    return (
      <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden bg-night">
        <div className="map-grid absolute inset-0" />
        <div className="absolute left-1/2 top-[38%] size-28 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/15 blur-2xl transition-opacity duration-500 group-hover:opacity-100 opacity-50" />
        <FallbackIcon
          className="absolute left-1/2 top-[38%] size-20 -translate-x-1/2 -translate-y-1/2 -rotate-12 text-white/15 transition duration-700 ease-out group-hover:translate-y-[-60%] group-hover:rotate-0 group-hover:scale-110 group-hover:text-accent/60"
          strokeWidth={1}
        />
      </div>
    )
  }

  return (
    <img
      src={imageUrl}
      alt=""
      loading="lazy"
      decoding="async"
      draggable={false}
      className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
    />
  )
}

// A photo card inside a mega menu slider (airports, stations, ports, tours).
// The text sits at the bottom on a dark fade. The whole card is one link.
export function MenuPhotoCard({ href, title, subtitle, eyebrow, badge, imageUrl, fallbackIcon, onLinkClick }: MenuPhotoCardProps) {
  return (
    <MenuLink
      href={href}
      onClick={onLinkClick}
      className="group relative isolate flex aspect-4/3 flex-col justify-end overflow-hidden rounded-2xl p-4 ring-1 ring-white/10 transition duration-300 hover:ring-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <MenuCardPhoto imageUrl={imageUrl} fallbackIcon={fallbackIcon} />
      {/* Dark fade from the bottom, so the white text is readable on any photo */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-night via-night/45 via-55% to-night/5" />

      {badge !== '' && (
        <span className="absolute right-3 top-3 rounded-full bg-night/55 px-2.5 py-1 text-[11px] font-semibold text-white ring-1 ring-white/15 backdrop-blur-md">
          {badge}
        </span>
      )}

      {eyebrow !== '' && (
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-bright">{eyebrow}</p>
      )}
      <p className="mt-0.5 line-clamp-1 text-base font-semibold leading-snug text-white">{title}</p>
      {subtitle !== '' && <p className="mt-0.5 truncate text-xs text-white/55">{subtitle}</p>}
    </MenuLink>
  )
}
