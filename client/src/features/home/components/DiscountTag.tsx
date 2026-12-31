import { FESTIVE_PROMO_CODE } from '../constants/heroContent'

// Navy and gold "New Year Special" badge shown to the left of the booking card in the hero.
// Top to bottom: gold "New Year Special" strip, navy box with "10% OFF All Bookings",
// and a gold strip with the discount code.
// All sizes are in `em`, so changing the text size on the outer div makes the whole badge bigger or smaller
// (it is smaller on short laptop screens so the booking card still fits, and very small on phones).
export function DiscountTag() {
  return (
    <div className="mx-auto w-[18em] text-center text-[12px] drop-shadow-[0_14px_24px_rgba(0,0,0,0.6)] motion-safe:animate-rise-in max-sm:text-[6px] short:text-[10px]">
      <div className="mx-[1em] rounded-t-[1em] bg-linear-to-b from-[#fff1b8] to-[#f5c04a] py-[0.5em]">
        <p className="text-[1.5em] font-extrabold uppercase italic text-[#0b1a4a]">New Year Special</p>
      </div>

      <div className="rounded-[1.4em] border-[0.3em] border-[#f5c04a] bg-linear-to-b from-[#16286b] to-[#0b1440] px-[1em] py-[1em] text-white">
        <p className="font-festive text-[3.8em] font-extrabold italic leading-none">10% OFF</p>
        <p className="mt-[0.4em] text-[1.4em] font-bold uppercase italic leading-none">All Bookings</p>
      </div>

      <div className="mx-[1em] rounded-b-[1em] bg-linear-to-b from-[#f5c04a] to-[#d49a1f] py-[0.5em]">
        <p className="text-[1.5em] font-bold italic text-[#0b1a4a]">
          Use Code: <span className="text-[1.4em] font-extrabold">{FESTIVE_PROMO_CODE}</span>
        </p>
      </div>
    </div>
  )
}
