import { Phone } from 'lucide-react'
import { COMPANY } from '../../../constants/company'

// Phone number on the right of the desktop header: a glowing orange circle with the number next to it.
// On smaller laptops (lg) only the circle shows, so all the menu buttons fit; the number shows from 2xl.
export function HeaderPhone() {
  return (
    <a
      href={COMPANY.phoneLink}
      aria-label={'Call us on ' + COMPANY.phoneDisplay}
      className="group hidden items-center gap-3 rounded-full p-1 transition-colors hover:bg-white/6 lg:inline-flex 2xl:pr-4"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-linear-to-br from-accent-bright to-accent text-white shadow-[0_8px_24px_-6px_rgba(252,98,3,0.75)] ring-4 ring-accent/15 transition-transform group-hover:scale-105">
        <Phone className="size-4" strokeWidth={2.25} />
      </span>
      <span className="hidden flex-col leading-tight 2xl:flex">
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/45">Call us</span>
        <span className="whitespace-nowrap text-sm font-semibold text-white">{COMPANY.phoneDisplay}</span>
      </span>
    </a>
  )
}
