import { ArrowRight } from 'lucide-react'
import { FESTIVE_FEATURES } from '../constants/heroContent'

// Gold gradient text, used on "Happy" and "2027"
const GOLD_TEXT = 'bg-linear-to-b from-[#fff1b8] via-[#f5c04a] to-[#c8901c] bg-clip-text text-transparent'

// New Year offer banner, shown on the left side of the hero.
// Top to bottom: "Happy New Year 2027" headline, short line,
// four services with gold dividers, and the "Book Now & Save 10%" button.
export function FestiveOffer() {
  return (
    <div className="max-w-2xl text-left">
      <FestiveHeadline />

      <p className="mt-6 hidden font-display text-2xl italic leading-snug text-white sm:block sm:text-3xl motion-safe:animate-rise-in motion-safe:[animation-delay:240ms] short:mt-3">
        Travel in Comfort and Style
        <br />
        with <span className="text-accent">Elite London Rides</span>.
      </p>

      <FestiveFeatures />

      <a
        href="#quote"
        className="mt-8 hidden h-16 items-center gap-4 rounded-full border-2 border-[#fde68a] bg-linear-to-b from-[#ffe08a] via-[#f5c04a] to-[#d49a1f] pl-8 pr-3 text-lg font-bold text-black shadow-[0_14px_34px_-12px_rgba(245,192,74,0.8)] transition hover:brightness-105 motion-safe:animate-rise-in motion-safe:[animation-delay:400ms] sm:inline-flex sm:text-2xl short:mt-5 short:h-14"
      >
        Book Now &amp; Save 10%
        <span className="grid size-10 place-items-center rounded-full bg-black text-white">
          <ArrowRight className="size-5" strokeWidth={2.5} />
        </span>
      </a>
    </div>
  )
}

// Centered on phones, left aligned from `sm` and up.
// Big headline: handwritten gold "Happy", white "New Year", and gold "2027" with a gold line on its right
function FestiveHeadline() {
  return (
    <h1 className="mt-8 text-center font-festive leading-none motion-safe:animate-rise-in motion-safe:[animation-delay:80ms] max-sm:mt-10 sm:mt-10 sm:text-left short:mt-8">
      <span className={`block font-script text-6xl font-normal sm:text-8xl very-short:text-7xl ${GOLD_TEXT}`}>
        Happy
      </span>
      <span className="block text-5xl font-extrabold uppercase text-white drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] sm:text-7xl very-short:text-6xl">
        New Year
      </span>
      <span className="flex items-center justify-center gap-4 sm:justify-start">
        <span className={`text-6xl font-extrabold sm:text-8xl very-short:text-7xl ${GOLD_TEXT}`}>2027</span>
        <span className="h-1 w-16 rounded-full bg-linear-to-r from-[#f5c04a] to-transparent sm:w-32" />
      </span>
    </h1>
  )
}

// Four services in a row (hidden on phones), with thin gold lines between them on bigger screens
function FestiveFeatures() {
  return (
    <ul className="mt-8 hidden grid-cols-2 gap-y-5 motion-safe:animate-rise-in motion-safe:[animation-delay:320ms] sm:grid sm:grid-cols-4 sm:divide-x sm:divide-[#f5c04a]/80 short:mt-5">
      {FESTIVE_FEATURES.map((feature) => {
        const Icon = feature.icon

        return (
          <li key={feature.title} className="flex items-center gap-2 pr-2 sm:px-3 sm:first:pl-0">
            <Icon className="size-8 shrink-0 text-[#f5c04a]" strokeWidth={2} />
            <span className="text-left text-sm font-medium leading-tight text-white sm:text-base">
              {feature.title}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
