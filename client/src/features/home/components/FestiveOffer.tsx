import { ArrowRight } from 'lucide-react'
import { FESTIVE_FEATURES } from '../constants/heroContent'

// Gold gradient text, used on "New Year"
const GOLD_TEXT = 'bg-linear-to-b from-[#fff1b8] via-[#f5c04a] to-[#c8901c] bg-clip-text text-transparent'

// Christmas & New Year offer banner, shown on the left side of the hero.
// Top to bottom: "Christmas & New Year Special Offer" headline, short line,
// four services with gold dividers, and the "Book Now & Save 10%" button.
export function FestiveOffer() {
  return (
    // Left padding on laptops keeps the text clear of the Christmas tree in the hero background
    <div className="max-w-2xl text-left lg:max-w-3xl lg:pl-24 xl:max-w-4xl xl:pl-40">
      <FestiveHeadline />

      <p className="mt-6 hidden text-lg font-semibold leading-snug text-white sm:block sm:text-2xl motion-safe:animate-rise-in motion-safe:[animation-delay:240ms] short:mt-3">
        Travel in Comfort and Style this Festive Season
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
// Big headline: white "Christmas &", gold "New Year", and handwritten "Special Offer" with a gold swoosh under it
function FestiveHeadline() {
  return (
    <h1 className="mt-8 text-center font-festive leading-none motion-safe:animate-rise-in motion-safe:[animation-delay:80ms] max-sm:mt-10 sm:mt-10 sm:text-left short:mt-8">
      <span className="relative mx-auto block w-fit text-5xl font-extrabold text-white sm:mx-0 drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] sm:text-7xl very-short:text-6xl">
        {/* Santa hat image sitting on the "C". Sizes are in `em`, so the hat grows and shrinks with the text. */}
        <img
          src="/Santa-hat.png"
          width={300}
          height={274}
          loading="lazy"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute left-[-0.58em] top-[-0.32em] w-[1.4em]"
        />
        Christmas &amp;
      </span>
      <span className={`block text-6xl font-extrabold sm:text-8xl very-short:text-7xl ${GOLD_TEXT}`}>
        New Year
      </span>
      <span className="relative mx-auto mt-1 block w-fit font-script text-5xl font-normal text-white sm:mx-0 sm:text-7xl very-short:text-6xl">
        Special Offer
        {/* Gold swoosh under "Special Offer" */}
        <span className="mt-1 block h-1 w-2/3 rounded-full bg-linear-to-r from-[#f5c04a] to-transparent" />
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
