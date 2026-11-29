import { useId } from 'react'
import { FESTIVE_PROMO_CODE } from '../constants/heroContent'

// Red "10% DISCOUNT" gift tag shown to the left of the booking card in the hero.
// Top to bottom: gold bow, red tag with "10% DISCOUNT", gold ribbon "on All Bookings",
// and a small red box with the discount code.
// All sizes are in `em`, so changing the text size on the outer div makes the whole tag bigger or smaller
// (it is smaller on short laptop screens so the booking card still fits, and very small on phones).
export function DiscountTag() {
  return (
    <div className="relative mx-auto w-[18em] pt-[2.6em] text-[12px] motion-safe:animate-rise-in max-sm:text-[6px] short:text-[10px]">
      <GoldBow className="absolute left-1/2 top-0 z-10 w-[8em] -translate-x-1/2 drop-shadow-[0_4px_6px_rgba(0,0,0,0.45)]" />

      {/* Red tag with "10% DISCOUNT" */}
      <div className="relative px-[1.2em] pb-[2.4em] pt-[2.6em] text-center text-white">
        <TagShape />
        <p className="relative font-festive text-[5.2em] font-extrabold leading-none drop-shadow-[0_3px_4px_rgba(0,0,0,0.45)]">
          10%
        </p>
        <p className="relative mt-[0.1em] text-[2.1em] font-bold uppercase leading-none tracking-wide drop-shadow-[0_2px_3px_rgba(0,0,0,0.4)]">
          Discount
        </p>
      </div>

      {/* Gold ribbon across the tag. The clip-path cuts a small "V" notch into both ends, like a real ribbon. */}
      <div className="relative z-10 -mx-[1.4em] -mt-[1.8em] -rotate-3 bg-linear-to-b from-[#fff1b8] via-[#f5c04a] to-[#c8901c] px-[1.5em] py-[0.45em] text-center shadow-[0_6px_12px_-4px_rgba(0,0,0,0.6)] [clip-path:polygon(0_0,100%_0,96%_50%,100%_100%,0_100%,4%_50%)]">
        <span className="text-[1.7em] font-bold text-black">on All Bookings</span>
      </div>

      {/* Small red box with the discount code and a gold stitched border */}
      <div className="relative mx-auto -mt-[0.2em] w-[15em] rounded-[0.8em] border-2 border-dashed border-[#f5c04a]/70 bg-linear-to-b from-[#d9202c] to-[#8f0d14] px-[1em] py-[0.5em] text-center shadow-[0_10px_20px_-8px_rgba(0,0,0,0.7)]">
        <p className="text-[1.35em] font-semibold leading-tight text-white">Use Code:</p>
        <p className="flex items-center justify-center gap-[0.4em] leading-tight">
          <span className="text-[0.9em] text-[#ffd84a]">✦</span>
          <span className="text-[1.9em] font-bold text-[#ffd84a]">{FESTIVE_PROMO_CODE}</span>
          <span className="text-[0.9em] text-[#ffd84a]">✦</span>
        </p>
      </div>
    </div>
  )
}

// Red tag background drawn with SVG: top corners cut off, a dashed "stitch" line inside,
// and a small hole at the top where the bow is tied.
// `preserveAspectRatio="none"` lets it stretch to the size of the tag;
// `vectorEffect="non-scaling-stroke"` keeps the dashed line the same thickness while stretching.
function TagShape() {
  // Each tag needs its own gradient id, because the tag is on the page twice (desktop and phone)
  const redGradientId = useId()

  return (
    <svg
      viewBox="0 0 300 240"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="absolute inset-0 size-full drop-shadow-[0_14px_24px_rgba(0,0,0,0.6)]"
    >
      <defs>
        <linearGradient id={redGradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e3222f" />
          <stop offset="100%" stopColor="#930e15" />
        </linearGradient>
      </defs>

      {/* Tag body */}
      <path d="M60 0 H240 L300 40 V232 Q300 240 292 240 H8 Q0 240 0 232 V40 Z" fill={`url(#${redGradientId})`} />

      {/* Dashed stitch line inside the edge */}
      <path
        d="M64 10 H236 L290 46 V230 H10 V46 Z"
        fill="none"
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1.5"
        strokeDasharray="6 5"
        vectorEffect="non-scaling-stroke"
      />

      {/* Hole for the bow */}
      <ellipse cx="150" cy="24" rx="8" ry="9" fill="#3b0a0e" />
    </svg>
  )
}

type GoldBowProps = {
  className?: string
}

// Gold bow on top of the tag: two loops, two ribbon tails and a knot in the middle
function GoldBow({ className }: GoldBowProps) {
  const goldGradientId = useId()

  return (
    <svg viewBox="0 0 120 74" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={goldGradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff3b0" />
          <stop offset="50%" stopColor="#f5c04a" />
          <stop offset="100%" stopColor="#b7801a" />
        </linearGradient>
      </defs>

      <g fill={`url(#${goldGradientId})`} stroke="#9a6510" strokeWidth="1">
        {/* Ribbon tails hanging down */}
        <path d="M56 40 L38 72 L47 67 L52 74 L62 42 Z" />
        <path d="M64 40 L82 72 L73 67 L68 74 L58 42 Z" />

        {/* Left and right loops */}
        <path d="M60 36 C40 6 6 6 8 26 C10 44 40 46 60 36 Z" />
        <path d="M60 36 C80 6 114 6 112 26 C110 44 80 46 60 36 Z" />

        {/* Knot in the middle */}
        <rect x="51" y="27" width="18" height="18" rx="6" />
      </g>
    </svg>
  )
}
