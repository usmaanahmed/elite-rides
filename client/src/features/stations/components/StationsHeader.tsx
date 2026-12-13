// Left side of the stations section: small "Rail transfers" label, big heading and short intro.
// On wide screens it stays in view while the list of stations scrolls past.
export function StationsHeader() {
  return (
    <div>
      <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-bright">
        <span className="h-px w-8 bg-accent" />
        London Train Station Transfers – Private Chauffeur & Executive Travel
      </p>
      <h2
        id="stations-heading"
        className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-white sm:text-5xl lg:text-[3.5rem]"
      >
        Elevating Every Journey{' '}
        <span className="bg-linear-to-r from-accent-bright to-accent bg-clip-text pr-1 font-display text-[1.12em] font-normal italic tracking-normal text-transparent">
          Beyond
        </span>{' '}
        the Railway Station
      </h2>
      <p className="mt-6 max-w-md text-base leading-relaxed text-white/60">
        Fixed-price Elite transfers to and from the stations listed here. Add meet & greet and your Elite
        will be waiting for you when you arrive.
      </p>
    </div>
  )
}
