// New Year fireworks drawn with SVG, shown in the hero background (purely decorative).

// The angles (in degrees) of the 16 rays of one firework
const RAY_ANGLES = [0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5, 180, 202.5, 225, 247.5, 270, 292.5, 315, 337.5]

type FireworkProps = {
  className: string
}

// One firework: rays going out from the centre, with a dot at the end of each ray.
// Its colour and size come from `className`.
function Firework({ className }: FireworkProps) {
  return (
    <svg viewBox="-50 -50 100 100" className={`absolute ${className}`}>
      {RAY_ANGLES.map((angle) => {
        return (
          <g key={angle} transform={`rotate(${angle})`} stroke="currentColor" fill="currentColor" strokeLinecap="round">
            <line x1="12" y1="0" x2="40" y2="0" strokeWidth="0.8" />
            <circle cx="45" cy="0" r="1.2" stroke="none" />
            <line x1="6" y1="6" x2="17" y2="17" strokeWidth="0.5" opacity="0.6" />
          </g>
        )
      })}
    </svg>
  )
}

// A few fireworks near the top of the hero
export function Fireworks() {
  return (
    <div className="absolute inset-0">
      <Firework className="-left-6 top-20 size-32 text-[#f5c04a] opacity-70 sm:size-52" />
      <Firework className="left-[38%] top-24 hidden size-32 text-[#f9a8d4] opacity-60 lg:block" />
      <Firework className="right-[30%] top-16 size-24 text-white opacity-50 sm:size-36" />
      <Firework className="right-4 top-28 hidden size-48 text-[#fde68a] opacity-60 lg:block" />
    </div>
  )
}
