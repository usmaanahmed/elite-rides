import { zodResolver } from '@hookform/resolvers/zod'
import { Luggage, Mail, Phone, User, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { BookingPageLayout } from '../../booking/components/BookingPageLayout'
import { DateField } from '../../booking/components/DateField'
import { MissingJourneyNotice } from '../../booking/components/MissingJourneyNotice'
import { PaymentMethodField } from '../../booking/components/PaymentMethodField'
import { SectionCard } from '../../booking/components/SectionCard'
import { SelectField } from '../../booking/components/SelectField'
import { SubmitButton } from '../../booking/components/SubmitButton'
import { TextField } from '../../booking/components/TextField'
import { TimeField } from '../../booking/components/TimeField'
import { usePublicSettings } from '../../booking/hooks/usePublicData'
import type { CreateBookingResult } from '../../booking/types/publicApi'
import { buildConfirmationLink } from '../../booking/utils/buildConfirmationLink'
import { buildNumberOptions } from '../../booking/utils/buildNumberOptions'
import { buildSuccessRedirectUrl } from '../../booking/utils/buildSuccessRedirectUrl'
import { getDefaultPickupTime } from '../../booking/utils/getDefaultPickupTime'
import { getTodayDateString } from '../../booking/utils/getTodayDateString'
import { FixedPriceOrderSummary } from '../components/FixedPriceOrderSummary'
import { FixedPriceRouteFields } from '../components/FixedPriceRouteFields'
import { FixedPriceVehiclePicker } from '../components/FixedPriceVehiclePicker'
import { useCreateFixedPriceBooking } from '../hooks/useCreateFixedPriceBooking'
import { fixedPriceBookingSchema, type FixedPriceBookingValues } from '../schemas/fixedPriceBookingSchema'
import type { FixedPriceVehicle } from '../types/fixedPrice'
import { clearFixedPriceDraft, loadFixedPriceDraft } from '../utils/fixedPriceDraftStorage'

// Generic booking page for anything that has a fixed price (airports now, other pages later).
// The chosen vehicle and its price come from the draft saved by the page the customer came from.
// The customer adds pickup, drop-off, date, time and their details, then the booking is made.
export function FixedPriceBookingPage() {
  const navigate = useNavigate()
  const draft = loadFixedPriceDraft()
  const settingsQuery = usePublicSettings()
  const createBookingMutation = useCreateFixedPriceBooking()

  // True while the browser is on its way to Stripe's payment page
  const [isOpeningPayment, setIsOpeningPayment] = useState(false)
  // The drop-off the customer picked from the list (needed when the drop-off must be inside an area)
  const [pickedDropoff, setPickedDropoff] = useState('')
  // Same for the pickup (needed when the pickup must be inside the airport area)
  const [pickedPickup, setPickedPickup] = useState('')
  // The vehicle the customer has chosen (city routes let the customer change it on this page)
  const [chosenVehicle, setChosenVehicle] = useState<FixedPriceVehicle | null>(draft ? draft.vehicle : null)

  // The pickup the box starts with: the airport name, or empty when the pickup must be searched in an area
  function getStartingPickup(): string {
    // Events: the pickup typed on the event page
    if (draft && draft.startingPickup) {
      return draft.startingPickup
    }
    if (!draft || !draft.fixedPickup) {
      return ''
    }
    if (draft.pickupArea) {
      return ''
    }
    return draft.fixedPickup
  }

  // Starting values: a pickup in two hours (the same default as the home page form)
  const defaultTime = getDefaultPickupTime()

  const {
    register,
    handleSubmit,
    control,
    getValues,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FixedPriceBookingValues>({
    resolver: zodResolver(fixedPriceBookingSchema),
    // No payment method yet: it is picked below once we know which ones the office has switched on
    defaultValues: {
      // Airport routes start with the airport as the pickup
      // (unless the airport has an area: then the customer searches inside it)
      pickup: getStartingPickup(),
      // City routes have a fixed drop-off
      dropoff: draft?.fixedDropoff ?? '',
      date: defaultTime.date,
      pickupHour: defaultTime.hour,
      pickupMinute: defaultTime.minute,
      name: '',
      email: '',
      phone: '',
      passengers: '1',
      luggage: '0',
      notes: '',
    },
    mode: 'onTouched',
  })
  const paymentMethod = useWatch({ control, name: 'paymentMethod' })

  // Once the settings arrive, pre-select the first payment method that is switched on (card first)
  const settingsData = settingsQuery.data
  useEffect(() => {
    if (!settingsData || getValues('paymentMethod')) {
      return
    }
    if (settingsData.cardPaymentAvailable) {
      setValue('paymentMethod', 'pay_card')
    } else if (settingsData.cashPaymentAvailable) {
      setValue('paymentMethod', 'pay_cash')
    }
  }, [settingsData, getValues, setValue])

  if (!draft) {
    return (
      <BookingPageLayout title="Your booking">
        <MissingJourneyNotice message="Your booking has expired or wasn't started. Please choose your vehicle again." />
      </BookingPageLayout>
    )
  }

  const vehicle = chosenVehicle ?? draft.vehicle
  const vehicleOptions = draft.vehicleOptions ?? []
  const settings = settingsQuery.data

  let maxPassengers = vehicle.passengerCapacity
  if (settings) {
    maxPassengers = Math.min(vehicle.passengerCapacity, settings.maxPassengers)
  }
  const passengerOptions = buildNumberOptions(1, maxPassengers, 1, false, '')
  const luggageOptions = buildNumberOptions(0, vehicle.luggageCapacity, 1, false, '')

  // Messages that stop the customer from booking online
  let blockingMessage = ''
  if (settings && !settings.guestLogin) {
    blockingMessage = 'Online booking needs a customer account, which is coming soon. Please call us to book.'
  } else if (settings && !settings.cardPaymentAvailable && !settings.cashPaymentAvailable) {
    blockingMessage = 'Online booking is not available right now. Please call us to book.'
  }

  // The customer picked another vehicle: use its price and keep the passengers / bags inside its limits
  function selectVehicle(newVehicle: FixedPriceVehicle): void {
    setChosenVehicle(newVehicle)
    if (Number(getValues('passengers')) > newVehicle.passengerCapacity) {
      setValue('passengers', '1')
    }
    if (Number(getValues('luggage')) > newVehicle.luggageCapacity) {
      setValue('luggage', '0')
    }
  }

  // The customer picked a suggested address: put it in the box
  function selectAddress(fieldName: 'pickup' | 'dropoff', address: string): void {
    setValue(fieldName, address, { shouldValidate: true, shouldDirty: true })
    if (fieldName === 'dropoff') {
      setPickedDropoff(address)
    } else {
      setPickedPickup(address)
    }
  }

  async function submitBooking(values: FixedPriceBookingValues): Promise<void> {
    if (!draft || !settings || blockingMessage !== '') {
      return
    }

    // Inside the airport area the pickup must be one of the suggested addresses too
    const pickupArea = draft.pickupArea ?? ''
    if (pickupArea !== '' && values.pickup !== pickedPickup) {
      setError('pickup', { message: 'Choose the pickup from the list (inside ' + draft.fixedPickup + ')' })
      return
    }

    // Inside an area (e.g. Central London) the drop-off must be one of the suggested addresses, not free text
    const dropoffArea = draft.dropoffArea ?? ''
    if (dropoffArea !== '' && values.dropoff !== pickedDropoff) {
      setError('dropoff', { message: 'Choose the drop-off from the list (inside ' + draft.sourceName + ')' })
      return
    }

    let result: CreateBookingResult
    try {
      result = await createBookingMutation.mutateAsync({
        sourceType: draft.sourceType,
        sourceId: draft.sourceId,
        vehicleId: vehicle.vehicleId,
        date: values.date,
        pickupTime: `${values.pickupHour}:${values.pickupMinute}`,
        pickup: values.pickup,
        dropoff: values.dropoff,
        passengers: Number(values.passengers),
        luggage: Number(values.luggage),
        customer: { name: values.name, email: values.email, phone: values.phone, customerId: '' },
        paymentMethod: values.paymentMethod,
        notes: values.notes,
      })
    } catch {
      // The error message is shown above the button
      return
    }

    clearFixedPriceDraft()
    const booking = result.booking

    // Card payment: go to Stripe's secure payment page. Stripe sends the customer back to our thank-you page.
    if (result.checkoutUrl !== '') {
      setIsOpeningPayment(true)
      window.location.assign(result.checkoutUrl)
      return
    }

    // The office can send customers to their own "thank you" page instead of ours
    // (not while a card payment is still owed: our page has the "Pay now" button)
    if (settings.bookingSuccessRedirectUrl !== '' && !booking.canPayByCard) {
      const redirectUrl = buildSuccessRedirectUrl(settings.bookingSuccessRedirectUrl, booking)
      if (redirectUrl) {
        window.location.assign(redirectUrl)
        return
      }
    }
    navigate(buildConfirmationLink(booking.reference), { replace: true })
  }

  let submitLabel = 'Confirm booking'
  if (settings && settings.isQuotation) {
    submitLabel = 'Request quote'
  } else if (paymentMethod === 'pay_card') {
    submitLabel = 'Continue to payment'
  }
  if (isSubmitting) {
    submitLabel = 'Booking…'
  }
  if (isOpeningPayment) {
    submitLabel = 'Opening secure payment…'
  }

  return (
    <BookingPageLayout title="Your booking" subtitle={`${draft.sourceName} · ${vehicle.vehicleName}`}>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        <form onSubmit={handleSubmit(submitBooking)} noValidate className="order-2 space-y-4 lg:order-1">
          {vehicleOptions.length > 0 && (
            <SectionCard title="Choose your vehicle" description="Fixed price for this journey.">
              <FixedPriceVehiclePicker
                vehicles={vehicleOptions}
                selectedVehicleId={vehicle.vehicleId}
                onSelect={selectVehicle}
              />
            </SectionCard>
          )}

          <SectionCard title="Your journey" description="Where should we collect you and where are you going?">
            <div className="space-y-3">
              <FixedPriceRouteFields
                register={register}
                errors={errors}
                onAddressSelect={selectAddress}
                fixedPickup={draft.fixedPickup ?? ''}
                pickupArea={draft.pickupArea ?? ''}
                dropoffArea={draft.dropoffArea ?? ''}
                fixedDropoff={draft.fixedDropoff ?? ''}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <DateField
                  id="fixed-price-date"
                  label="Date"
                  min={getTodayDateString()}
                  error={errors.date?.message}
                  {...register('date')}
                />
                <TimeField
                  id="fixed-price-time"
                  label="Pickup time"
                  hourField={register('pickupHour')}
                  minuteField={register('pickupMinute')}
                  error={errors.pickupHour?.message}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <SelectField
                  id="fixed-price-passengers"
                  label="Passengers"
                  icon={Users}
                  options={passengerOptions}
                  {...register('passengers')}
                />
                <SelectField
                  id="fixed-price-luggage"
                  label="Large bags"
                  icon={Luggage}
                  options={luggageOptions}
                  {...register('luggage')}
                />
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Passenger">
            <div className="space-y-3">
              <TextField
                id="fixed-price-name"
                label="Full name"
                icon={User}
                autoComplete="name"
                error={errors.name?.message}
                {...register('name')}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <TextField
                  id="fixed-price-email"
                  label="Email"
                  icon={Mail}
                  type="email"
                  autoComplete="email"
                  error={errors.email?.message}
                  {...register('email')}
                />
                <TextField
                  id="fixed-price-phone"
                  label="Phone"
                  icon={Phone}
                  type="tel"
                  autoComplete="tel"
                  error={errors.phone?.message}
                  {...register('phone')}
                />
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Notes for the driver" description="Optional.">
            <textarea
              rows={3}
              aria-label="Notes for the driver"
              className="block w-full resize-y rounded-2xl border border-line bg-surface-muted px-4 py-3 text-base text-ink outline-none transition placeholder:text-muted/60 focus:border-accent/50 focus:bg-surface focus:ring-4 focus:ring-accent/10 sm:text-sm"
              placeholder="e.g. flight number, child seat needed, call on arrival"
              {...register('notes')}
            />
            {errors.notes?.message && <p className="mt-2 text-sm font-medium text-danger">{errors.notes.message}</p>}
          </SectionCard>

          {settings && (
            <SectionCard title="Payment">
              <PaymentMethodField
                field={register('paymentMethod')}
                showCard={settings.cardPaymentAvailable}
                showCash={settings.cashPaymentAvailable}
                error={errors.paymentMethod?.message}
              />
              {settings.isQuotation && (
                <p className="mt-3 text-sm text-muted">
                  We'll check your request and confirm the price before your journey is booked.
                </p>
              )}
            </SectionCard>
          )}

          {blockingMessage && (
            <p className="rounded-2xl bg-surface p-4 text-sm font-medium text-danger">{blockingMessage}</p>
          )}
          {createBookingMutation.isError && (
            <p className="rounded-2xl bg-surface p-4 text-sm font-medium text-danger">
              {createBookingMutation.error.message}
            </p>
          )}

          {blockingMessage === '' && (
            <SubmitButton label={submitLabel} disabled={!settings || isSubmitting || isOpeningPayment} />
          )}

          <p className="text-center text-sm text-white/60">
            Wrong vehicle?{' '}
            <Link to={draft.backLink} className="font-semibold text-white hover:text-accent-bright">
              Choose another
            </Link>
          </p>
        </form>

        <div className="order-1 lg:sticky lg:top-6 lg:order-2">
          <FixedPriceOrderSummary draft={{ ...draft, vehicle: vehicle }} />
        </div>
      </div>
    </BookingPageLayout>
  )
}
