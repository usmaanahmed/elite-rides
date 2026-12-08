import { zodResolver } from '@hookform/resolvers/zod'
import { Globe, Mail, MapPin, UserRound } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { DRIVER_AIRPORTS } from '../constants/driverAirports'
import { DRIVER_LANGUAGES } from '../constants/driverLanguages'
import { driverPersonalSchema } from '../schemas/driverPersonalSchema'
import type { DriverPersonalValues } from '../types/driver'
import { DRIVER_INPUT_CLASSES, DriverFormField } from './DriverFormField'
import { DriverCitySelect } from './DriverCitySelect'
import { DriverStepCard } from './DriverStepCard'

type DriverPersonalDetailsFormProps = {
  // Values typed before (when the driver comes back with the Back button)
  defaultValues: DriverPersonalValues
  // Called with the values when they are all valid
  onNext: (values: DriverPersonalValues) => void
}

// Step 1 of "Drive with us": the driver's contact details, city, languages and airports
export function DriverPersonalDetailsForm({ defaultValues, onNext }: DriverPersonalDetailsFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<DriverPersonalValues>({
    resolver: zodResolver(driverPersonalSchema),
    defaultValues: defaultValues,
  })

  // The languages ticked right now (used to highlight the chosen buttons)
  const chosenLanguages = watch('languages')
  const chosenCity = watch('city')
  const chosenAirports = watch('airports')


  return (
    <DriverStepCard
      icon={UserRound}
      title="Personal Details"
      subtitle="Tell us how to contact you and where you are available to drive."
      stepNumber={1}
      onSubmit={handleSubmit(onNext)}
      submitLabel="Next Step"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <DriverFormField label="Full Name" inputId="driver-full-name" isRequired error={errors.fullName?.message}>
          <input id="driver-full-name" {...register('fullName')} placeholder="Enter your full name" className={DRIVER_INPUT_CLASSES} />
        </DriverFormField>
        <DriverFormField label="Phone" inputId="driver-phone" isRequired error={errors.phone?.message}>
          <input id="driver-phone" type="tel" {...register('phone')} placeholder="Enter your phone number" className={DRIVER_INPUT_CLASSES} />
        </DriverFormField>
        <DriverFormField label="6-Digit PIN" inputId="driver-pin" isRequired error={errors.pin?.message}>
          <input
            id="driver-pin"
            type="password"
            inputMode="numeric"
            maxLength={6}
            autoComplete="new-password"
            {...register('pin')}
            placeholder="Enter 6 digit PIN"
            className={DRIVER_INPUT_CLASSES}
          />
        </DriverFormField>
        <DriverFormField label="Confirm PIN" inputId="driver-confirm-pin" isRequired error={errors.confirmPin?.message}>
          <input
            id="driver-confirm-pin"
            type="password"
            inputMode="numeric"
            maxLength={6}
            autoComplete="new-password"
            {...register('confirmPin')}
            placeholder="Confirm 6 digit PIN"
            className={DRIVER_INPUT_CLASSES}
          />
        </DriverFormField>
        <div className="sm:col-span-2 sm:max-w-sm">
          <DriverFormField label="Email Address" inputId="driver-email" isRequired error={errors.email?.message}>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-white/60" />
              <input
                id="driver-email"
                type="email"
                {...register('email')}
                placeholder="Enter your email address"
                className={DRIVER_INPUT_CLASSES + ' pl-11'}
              />
            </div>
          </DriverFormField>
        </div>
      </div>

      <div className="mt-8 flex items-center gap-2 border-t border-accent/60 pt-6 text-sm font-bold uppercase tracking-wide text-white">
        <MapPin className="size-5 text-accent" />
        Location and Languages
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <DriverFormField label="City" inputId="driver-city" isRequired error={errors.city?.message}>
          <DriverCitySelect
            inputId="driver-city"
            value={chosenCity}
            onChange={(city) => setValue('city', city, { shouldValidate: true })}
          />
        </DriverFormField>
        <DriverFormField label="Preferred Language" inputId="driver-preferred-language" isRequired error={errors.preferredLanguage?.message}>
          <select id="driver-preferred-language" {...register('preferredLanguage')} className={DRIVER_INPUT_CLASSES}>
            <option value="" className="text-ink">
              Select preferred language
            </option>
            {DRIVER_LANGUAGES.map((language) => (
              <option key={language} value={language} className="text-ink">
                {language}
              </option>
            ))}
          </select>
        </DriverFormField>
      </div>

      <fieldset className="mt-5">
        <legend className="mb-2 text-sm font-semibold text-white">
          Languages Spoken <span className="text-accent">*</span>
        </legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {DRIVER_LANGUAGES.map((language) => {
            let labelClasses = 'border-white/15 bg-white/5 text-white'
            if (chosenLanguages.includes(language)) {
              labelClasses = 'border-accent bg-accent/20 text-white'
            }
            return (
              <label
                key={language}
                className={'flex h-11 cursor-pointer items-center gap-3 rounded-xl border px-4 text-sm ' + labelClasses}
              >
                <input type="checkbox" value={language} {...register('languages')} className="sr-only" />
                <Globe className="size-4 text-white/70" />
                {language}
              </label>
            )
          })}
        </div>
        <p className="mt-2 text-xs text-white/60">Select every language you can comfortably use with customers.</p>
        {errors.languages && <p className="mt-1.5 text-xs font-medium text-danger">{errors.languages.message}</p>}
      </fieldset>

      <fieldset className="mt-5">
        <legend className="mb-2 text-sm font-semibold text-white">
          Airports <span className="text-accent">*</span>
        </legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {DRIVER_AIRPORTS.map((airport) => {
            let labelClasses = 'border-white/15 bg-white/5 text-white'
            if (chosenAirports.includes(airport)) {
              labelClasses = 'border-accent bg-accent/20 text-white'
            }
            return (
              <label
                key={airport}
                className={'flex h-11 cursor-pointer items-center gap-3 rounded-xl border px-4 text-sm ' + labelClasses}
              >
                <input type="checkbox" value={airport} {...register('airports')} className="sr-only" />
                <MapPin className="size-4 text-white/70" />
                {airport}
              </label>
            )
          })}
        </div>
        <p className="mt-2 text-xs text-white/60">Select every airport you can drive from.</p>
        {errors.airports && <p className="mt-1.5 text-xs font-medium text-danger">{errors.airports.message}</p>}
      </fieldset>

    </DriverStepCard>
  )
}
