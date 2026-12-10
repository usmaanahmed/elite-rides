import { Headset, Phone } from 'lucide-react'
import { COMPANY } from '../../../shared/constants/company'

// Card under the vehicle list for customers who aren't sure which vehicle to pick
export function VehicleHelpCard() {
  return (
    <div className="flex flex-col gap-4 rounded-[28px] border border-white/10 bg-linear-to-r from-white/4 to-transparent p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="flex items-start gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/6 text-accent-bright ring-1 ring-white/10">
          <Headset className="size-5" strokeWidth={1.75} />
        </span>
        <div>
          <p className="text-base font-semibold text-white">Not sure which vehicle is right?</p>
          <p className="mt-0.5 text-sm leading-relaxed text-white/55">
            Larger groups, extra luggage or special requests — our team will help you choose.
          </p>
        </div>
      </div>
      <a
        href={COMPANY.phoneLink}
        className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-ink transition hover:bg-white/90"
      >
        <Phone className="size-4" strokeWidth={2} />
        {COMPANY.phoneDisplay}
      </a>
    </div>
  )
}
