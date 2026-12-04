type RouteSectionHeadingProps = {
  // id of the <h2>, used by the section's aria-labelledby
  id: string
  // Small orange label above the title, e.g. "Your journey"
  eyebrow: string
  title: string
  description?: string
}

// Same heading look for every section of the airport route page: small label, title and an optional line of text
export function RouteSectionHeading({ id, eyebrow, title, description }: RouteSectionHeadingProps) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-bright">{eyebrow}</p>
      <h2 id={id} className="mt-2.5 text-2xl font-semibold tracking-[-0.02em] text-white sm:text-[28px]">
        {title}
      </h2>
      {description && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/55 sm:text-[15px]">{description}</p>}
    </div>
  )
}
