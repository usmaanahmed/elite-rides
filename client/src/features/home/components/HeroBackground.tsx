import { HeroRouteLine } from './HeroRouteLine'

// Decorative layers behind the hero content (purely visual, hidden from screen readers):
// London night photo with a dark layer on top, warm orange glow, cool city-light glow, faint map grid, the journey line, the Christmas tree,
// and a fade at the bottom.
export function HeroBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {/* London night photo covering the whole hero */}
      <img src="/london.jpg" alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover object-center" />

      {/* Dark layer only on the left side, behind the text. It fades out by 70% of the width,
          so the right side of the photo (Big Ben, the car) stays clear. */}
      <div className="absolute inset-0 bg-linear-to-r from-night/80 via-night/55 via-45% to-transparent to-70%" />

      {/* Orange glow behind the booking card */}
      <div className="absolute -right-48 -top-48 size-[720px] rounded-full bg-accent/15 blur-[140px]" />

      {/* Cool blue glow in the bottom left, like city lights at night */}
      <div className="absolute -bottom-64 -left-48 size-[640px] rounded-full bg-dusk/15 blur-[140px]" />

      {/* Faint map grid (style in index.css) */}
      <div className="map-grid absolute inset-0" />

      <HeroRouteLine />

      {/* Christmas tree on the left edge (laptops and up only, there is no room for it on phones).
          It is only half a tree, so it sits flush with the left edge and the bottom of the hero. */}
      <img
        src="/tree.png"
        fetchPriority="high"
        alt=""
        className="absolute bottom-0 left-0 hidden h-[88%] w-auto max-w-none lg:block"
      />

      {/* Darkens the bottom edge so the hero blends into the next section */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-night to-transparent" />
    </div>
  )
}
