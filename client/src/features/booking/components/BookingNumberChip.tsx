import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

type BookingNumberChipProps = {
  bookingNumber: string
}

// Glass "ticket" with the booking number and a button that copies it
export function BookingNumberChip({ bookingNumber }: BookingNumberChipProps) {
  const [isCopied, setIsCopied] = useState(false)

  async function handleCopy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(bookingNumber)
      setIsCopied(true)
      // Show the tick for 2 seconds, then go back to the copy icon
      setTimeout(() => setIsCopied(false), 2000)
    } catch {
      // Some browsers block copying; the number is still on screen, so do nothing
    }
  }

  return (
    <div className="inline-flex items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.04] py-2.5 pl-5 pr-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur">
      <div className="text-left">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/45">Booking number</p>
        <p className="mt-0.5 text-xl font-semibold tracking-[0.08em] text-white tabular-nums">{bookingNumber}</p>
      </div>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={isCopied ? 'Booking number copied' : 'Copy booking number'}
        className="grid size-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-white/70 transition hover:bg-white/10 hover:text-white"
      >
        {isCopied ? (
          <Check className="size-4 text-accent-bright" strokeWidth={2.5} />
        ) : (
          <Copy className="size-4" strokeWidth={2} />
        )}
      </button>
    </div>
  )
}
