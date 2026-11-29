import { LockKeyhole } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { ROUTES } from '../../../shared/constants/routes'
import { DEFAULT_MAX_PASSENGERS } from '../constants/bookingOptions'
import { usePublicSettings } from '../hooks/usePublicData'
import type { HourlyFormValues } from '../schemas/hourlyFormSchema'
import type { TransferFormValues } from '../schemas/transferFormSchema'
import type { BookingTab } from '../types/booking'
import { loadBookingDraft, saveJourney } from '../utils/bookingDraftStorage'
import { buildHourlyJourney, buildTransferJourney } from '../utils/buildJourney'
import { getStartingPickup } from '../utils/getStartingPickup'
import { BookingTabs } from './BookingTabs'
import { HourlyForm } from './HourlyForm'
import { TransferForm } from './TransferForm'

// The booking card on the right of the hero: tabs + the form for the chosen tab.
// Submitting saves the journey and opens step 2 (choose a vehicle with prices).
export function BookingWidget() {
  const navigate = useNavigate()
  const location = useLocation()
  // Pickup sent by another page (e.g. the airport page), or '' if none
  const startingPickup = getStartingPickup(location.state)
  const settingsQuery = usePublicSettings()
  // The journey entered before, so "Change" brings the customer back to a filled-in form
  const [savedJourney] = useState(() => {
    const draft = loadBookingDraft()
    return draft ? draft.journey : null
  })
  const [activeTab, setActiveTab] = useState<BookingTab>(() => {
    if (savedJourney && savedJourney.tripType === 'hourly') {
      return 'hourly'
    }
    return 'transfer'
  })

  // Admin settings decide the passenger limit and whether hourly hire is offered
  let maxPassengers = DEFAULT_MAX_PASSENGERS
  let isHourlyAvailable = false
  if (settingsQuery.data) {
    maxPassengers = settingsQuery.data.maxPassengers
    isHourlyAvailable = settingsQuery.data.hourlyRateStatus
  }

  // If hourly hire is switched off, the Transfer form is the only one
  let visibleTab = activeTab
  if (!isHourlyAvailable) {
    visibleTab = 'transfer'
  }

  function handleTransferSubmit(values: TransferFormValues): void {
    saveJourney(buildTransferJourney(values))
    navigate(ROUTES.chooseVehicle)
  }

  function handleHourlySubmit(values: HourlyFormValues): void {
    saveJourney(buildHourlyJourney(values))
    navigate(ROUTES.chooseVehicle)
  }

  return (
    <div id="quote" className="relative w-full max-w-xl scroll-mt-6 lg:max-w-none">
      {/* Soft orange glow behind the card */}
      <div aria-hidden="true" className="absolute -inset-6 rounded-[44px] bg-accent/10 blur-3xl" />

      {/* p-4 on phones gives the fields a little more room; sm:p-7 from tablets up; p-5 on short laptop screens */}
      <div className="relative rounded-[28px] bg-surface p-4 text-ink shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/10 max-sm:p-3 sm:p-7 short:p-5">
        {/* On very short laptop screens the heading is hidden from view (still read by screen readers), so the hero fits */}
        <div className="mb-5 max-sm:sr-only short:mb-3 very-short:sr-only">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-ink">Instant quote</p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink">Book Your Elite Rides</h2>
        </div>

        {isHourlyAvailable && <BookingTabs activeTab={visibleTab} onChange={setActiveTab} />}

        {/* Both forms stay mounted (just hidden), so typed details aren't lost when switching tabs */}
        <div className={isHourlyAvailable ? 'mt-4 short:mt-3' : ''}>
          <div hidden={visibleTab !== 'transfer'}>
            <TransferForm
              onSubmit={handleTransferSubmit}
              maxPassengers={maxPassengers}
              savedJourney={savedJourney}
              startingPickup={startingPickup}
              startingPickupKey={location.key}
            />
          </div>
          {isHourlyAvailable && (
            <div hidden={visibleTab !== 'hourly'}>
              <HourlyForm onSubmit={handleHourlySubmit} maxPassengers={maxPassengers} savedJourney={savedJourney} />
            </div>
          )}
        </div>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted max-sm:mt-2 short:mt-3">
          <LockKeyhole className="size-3.5" strokeWidth={2} />
          No payment needed to see prices
        </p>
      </div>
    </div>
  )
}
