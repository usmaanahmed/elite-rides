import { Link } from 'react-router'
import { COMPANY } from '../../constants/company'

// Brand logo: the company logo image + the company name.
// Links back to the home page (without reloading the page).
export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-3" aria-label={`${COMPANY.name} home`}>
      <img src="/elite-logo.webp" alt="" className="size-12 rounded-xl bg-white object-contain" />
      <span className="flex flex-col leading-none">
        <span className="text-[15px] font-semibold uppercase tracking-[0.2em] text-white">Elite London</span>
        <span className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.28em] text-white/45">Rides</span>
      </span>
    </Link>
  )
}
