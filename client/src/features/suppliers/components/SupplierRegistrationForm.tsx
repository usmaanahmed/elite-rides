import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { DRIVER_INPUT_CLASSES, DriverFormField } from '../../drivers/components/DriverFormField'
import { SUPPLIER_COUNTRIES, SUPPLIER_CURRENCIES, SUPPLIER_DISTANCE_UNITS, SUPPLIER_TIME_ZONES } from '../constants/supplierOptions'
import { useSendSupplierRegistration } from '../hooks/useSendSupplierRegistration'
import { supplierSchema } from '../schemas/supplierSchema'
import type { SupplierFormValues } from '../types/supplier'
import { SupplierFormSection } from './SupplierFormSection'

// Starting values of the form
const EMPTY_VALUES: SupplierFormValues = {
  companyName: '',
  vatNumber: '',
  address: '',
  postCode: '',
  city: '',
  country: '',
  managementFullName: '',
  managementPhone: '',
  managementEmail: '',
  accountsFullName: '',
  accountsPhone: '',
  accountsEmail: '',
  reservationsEmail: '',
  password: '',
  emergencyPhone1: '',
  emergencyPhone2: '',
  whatsAppNumber: '',
  currency: '',
  distanceUnit: 'Kilometer',
  timeZone: SUPPLIER_TIME_ZONES[2],
  acceptPaymentToDriver: 'yes',
  areasServed: '',
  fleetInformation: '',
}

// Same look as the drop-down boxes of the "Drive with us" form
const SELECT_CLASSES = DRIVER_INPUT_CLASSES + ' [&>option]:text-black'

// The full "Supplier Account Registration" form. Shows a thank-you message after it is sent.
export function SupplierRegistrationForm() {
  const sendMutation = useSendSupplierRegistration()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierSchema),
    defaultValues: EMPTY_VALUES,
  })

  function submitForm(values: SupplierFormValues): void {
    sendMutation.mutate(values, {
      onSuccess: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
    })
  }

  if (sendMutation.isSuccess) {
    return (
      <div className="rounded-3xl border border-white/15 bg-night-raised/80 p-8 text-center backdrop-blur">
        <CheckCircle2 className="mx-auto size-14 text-accent" />
        <h2 className="mt-5 text-2xl font-semibold text-white">Thank you for registering</h2>
        <p className="mt-3 text-white/75">
          We have received your supplier details. Our team will check them and contact you on the email address you gave us.
        </p>
      </div>
    )
  }

  let serverError = ''
  if (sendMutation.isError) {
    serverError = sendMutation.error.message
  }

  return (
    <form
      onSubmit={handleSubmit(submitForm)}
      noValidate
      className="space-y-8 rounded-3xl border border-white/15 bg-night-raised/80 p-5 shadow-2xl backdrop-blur sm:p-8"
    >
      <SupplierFormSection title="Company Details">
        <DriverFormField label="Company Name" inputId="supplier-company" isRequired error={errors.companyName?.message}>
          <input id="supplier-company" {...register('companyName')} className={DRIVER_INPUT_CLASSES} />
        </DriverFormField>
        <DriverFormField label="VAT Number" inputId="supplier-vat" isRequired error={errors.vatNumber?.message}>
          <input id="supplier-vat" {...register('vatNumber')} className={DRIVER_INPUT_CLASSES} />
        </DriverFormField>
        <DriverFormField label="Address" inputId="supplier-address" isRequired error={errors.address?.message}>
          <input id="supplier-address" {...register('address')} className={DRIVER_INPUT_CLASSES} />
        </DriverFormField>
        <DriverFormField label="Post Code" inputId="supplier-post-code" isRequired error={errors.postCode?.message}>
          <input id="supplier-post-code" {...register('postCode')} className={DRIVER_INPUT_CLASSES} />
        </DriverFormField>
        <DriverFormField label="City" inputId="supplier-city" isRequired error={errors.city?.message}>
          <input id="supplier-city" {...register('city')} className={DRIVER_INPUT_CLASSES} />
        </DriverFormField>
        <DriverFormField label="Country" inputId="supplier-country" isRequired error={errors.country?.message}>
          <select id="supplier-country" {...register('country')} className={SELECT_CLASSES}>
            <option value="">Select Country</option>
            {SUPPLIER_COUNTRIES.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </DriverFormField>
      </SupplierFormSection>

      <SupplierFormSection title="Management">
        <DriverFormField label="Full Name" inputId="supplier-management-name" isRequired error={errors.managementFullName?.message}>
          <input id="supplier-management-name" {...register('managementFullName')} className={DRIVER_INPUT_CLASSES} />
        </DriverFormField>
        <DriverFormField label="Phone Number" inputId="supplier-management-phone" isRequired error={errors.managementPhone?.message}>
          <input
            id="supplier-management-phone"
            type="tel"
            {...register('managementPhone')}
            placeholder="ex: +44 20722424326"
            className={DRIVER_INPUT_CLASSES}
          />
        </DriverFormField>
        <DriverFormField label="E-mail" inputId="supplier-management-email" isRequired error={errors.managementEmail?.message}>
          <input id="supplier-management-email" type="email" {...register('managementEmail')} className={DRIVER_INPUT_CLASSES} />
        </DriverFormField>
      </SupplierFormSection>

      <SupplierFormSection title="Accounts / Finance">
        <DriverFormField label="Full Name" inputId="supplier-accounts-name" isRequired error={errors.accountsFullName?.message}>
          <input id="supplier-accounts-name" {...register('accountsFullName')} className={DRIVER_INPUT_CLASSES} />
        </DriverFormField>
        <DriverFormField label="Phone Number" inputId="supplier-accounts-phone" isRequired error={errors.accountsPhone?.message}>
          <input
            id="supplier-accounts-phone"
            type="tel"
            {...register('accountsPhone')}
            placeholder="ex: +44 20722424326"
            className={DRIVER_INPUT_CLASSES}
          />
        </DriverFormField>
        <DriverFormField label="E-mail" inputId="supplier-accounts-email" isRequired error={errors.accountsEmail?.message}>
          <input id="supplier-accounts-email" type="email" {...register('accountsEmail')} className={DRIVER_INPUT_CLASSES} />
        </DriverFormField>
      </SupplierFormSection>

      <SupplierFormSection title="Account & Contact" description="The reservations e-mail address is your username to log in.">
        <DriverFormField label="E-mail Address for Reservations" inputId="supplier-reservations-email" isRequired error={errors.reservationsEmail?.message}>
          <input id="supplier-reservations-email" type="email" {...register('reservationsEmail')} className={DRIVER_INPUT_CLASSES} />
        </DriverFormField>
        <DriverFormField label="Password" inputId="supplier-password" isRequired error={errors.password?.message}>
          <input
            id="supplier-password"
            type="password"
            autoComplete="new-password"
            {...register('password')}
            placeholder="At least 8 characters"
            className={DRIVER_INPUT_CLASSES}
          />
        </DriverFormField>
        <DriverFormField
          label="Emergency Phone Number 1"
          labelHint="(Number will be used to fix the incident)"
          inputId="supplier-emergency-1"
          isRequired
          error={errors.emergencyPhone1?.message}
        >
          <input id="supplier-emergency-1" type="tel" {...register('emergencyPhone1')} placeholder="ex: +44 7866377354" className={DRIVER_INPUT_CLASSES} />
        </DriverFormField>
        <DriverFormField
          label="Emergency Phone Number 2"
          labelHint="(Number will be used to fix the incident)"
          inputId="supplier-emergency-2"
          error={errors.emergencyPhone2?.message}
        >
          <input id="supplier-emergency-2" type="tel" {...register('emergencyPhone2')} placeholder="ex: +44 7866377354" className={DRIVER_INPUT_CLASSES} />
        </DriverFormField>
        <DriverFormField
          label="WhatsApp Number"
          labelHint="(Number will be used to fix the incident)"
          inputId="supplier-whatsapp"
          error={errors.whatsAppNumber?.message}
        >
          <input id="supplier-whatsapp" type="tel" {...register('whatsAppNumber')} placeholder="ex: +44 7866377354" className={DRIVER_INPUT_CLASSES} />
        </DriverFormField>
      </SupplierFormSection>

      <SupplierFormSection title="Settings">
        <DriverFormField label="Currency" inputId="supplier-currency" isRequired error={errors.currency?.message}>
          <select id="supplier-currency" {...register('currency')} className={SELECT_CLASSES}>
            <option value="">- Select currency -</option>
            {SUPPLIER_CURRENCIES.map((currency) => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>
        </DriverFormField>
        <DriverFormField label="Units of Distance" inputId="supplier-distance" isRequired error={errors.distanceUnit?.message}>
          <select id="supplier-distance" {...register('distanceUnit')} className={SELECT_CLASSES}>
            {SUPPLIER_DISTANCE_UNITS.map((unit) => (
              <option key={unit} value={unit}>
                {unit}
              </option>
            ))}
          </select>
        </DriverFormField>
        <DriverFormField label="Time Zone" inputId="supplier-time-zone" isRequired error={errors.timeZone?.message}>
          <select id="supplier-time-zone" {...register('timeZone')} className={SELECT_CLASSES}>
            {SUPPLIER_TIME_ZONES.map((timeZone) => (
              <option key={timeZone} value={timeZone}>
                {timeZone}
              </option>
            ))}
          </select>
        </DriverFormField>
        <fieldset>
          <legend className="mb-2 block text-sm font-semibold text-white">Do you accept payment to the driver?</legend>
          <div className="flex h-12 items-center gap-6 text-sm text-white">
            <label className="flex items-center gap-2">
              <input type="radio" value="yes" {...register('acceptPaymentToDriver')} className="accent-accent" />
              Yes
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" value="no" {...register('acceptPaymentToDriver')} className="accent-accent" />
              No
            </label>
          </div>
        </fieldset>
      </SupplierFormSection>

      <section className="border-t border-white/10 pt-6">
        <h2 className="text-lg font-semibold text-white">Where do you provide service?</h2>
        <p className="mt-1 text-sm text-white/70">
          Please select the locations from/to where you can provide service. We will send you reservations where pick-up or drop-off is near the
          locations you select here.
        </p>
        <div className="mt-5 space-y-5">
          <DriverFormField label="Areas Served" inputId="supplier-areas" isRequired error={errors.areasServed?.message}>
            <input
              id="supplier-areas"
              {...register('areasServed')}
              placeholder="e.g. London, Manchester, Heathrow Airport"
              className={DRIVER_INPUT_CLASSES}
            />
          </DriverFormField>
          <DriverFormField label="Fleet Information" inputId="supplier-fleet" error={errors.fleetInformation?.message}>
            <textarea
              id="supplier-fleet"
              rows={4}
              {...register('fleetInformation')}
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/50 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
            />
          </DriverFormField>
        </div>
      </section>

      {serverError !== '' && (
        <p role="alert" className="rounded-xl border border-danger/50 bg-danger/10 px-4 py-3 text-sm text-white">
          {serverError}
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={sendMutation.isPending}
          className="h-12 rounded-xl bg-accent px-8 text-sm font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {sendMutation.isPending ? 'Sending…' : 'Submit'}
        </button>
      </div>
    </form>
  )
}
