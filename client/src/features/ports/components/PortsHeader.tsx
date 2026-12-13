// Left side of the ports section: small "Sea port transfers" label, big heading and short intro.
// On wide screens it stays in view while the list of ports scrolls past.
export function PortsHeader() {
  return (
    <div>
      <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-bright">
        <span className="h-px w-8 bg-accent" />
        Sea port transfers
      </p>
      <h2
        id="ports-heading"
        className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-white sm:text-5xl lg:text-[3.5rem]"
      >
        Off the ship,{' '}
        <span className="bg-linear-to-r from-accent-bright to-accent bg-clip-text pr-1 font-display text-[1.12em] font-normal italic tracking-normal text-transparent">
          into
        </span>{' '}
        the car.
      </h2>
      <p className="mt-6 max-w-md text-base leading-relaxed text-white/60">
        Fixed-price Elite transfers to and from the ports listed here. Add meet & greet and your Elite
        will be waiting for you when you arrive.
      </p>
    </div>
  )
}
