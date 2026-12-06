import { zodResolver } from '@hookform/resolvers/zod'
import { CarFront } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { usePublicVehicles } from '../../booking/hooks/usePublicData'
import { DRIVER_VEHICLE_TYPES } from '../constants/driverVehicleTypes'
import { driverDrivingSchema } from '../schemas/driverDrivingSchema'
import type { DriverDrivingValues } from '../types/driver'
import { DRIVER_INPUT_CLASSES, DriverFormField } from './DriverFormField'
import { DriverStepCard } from './DriverStepCard'

type DriverDrivingInfoFormProps = {
  // Values typed before (when the driver comes back with the Back button)
  defaultValues: DriverDrivingValues
  onBack: () => void
  // Called with the values when they are all valid
  onNext: (values: DriverDrivingValues) => void
}

// Step 2 of "Drive with us": the driver's vehicle (type comes from the vehicles saved in the admin panel) and licence number
export function DriverDrivingInfoForm({ defaultValues, onBack, onNext }: DriverDrivingInfoFormProps) {
  const vehiclesQuery = usePublicVehicles()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DriverDrivingValues>({
    resolver: zodResolver(driverDrivingSchema),
    defaultValues: defaultValues,
  })

  // The standard types, plus any type added on the admin Vehicles page that is not in the list yet
  const vehicleTypes: string[] = [...DRIVER_VEHICLE_TYPES]
  if (vehiclesQuery.data) {
    for (const vehicle of vehiclesQuery.data) {
      if (!vehicleTypes.includes(vehicle.name)) {
        vehicleTypes.push(vehicle.name)
      }
    }
  }

  return (
    <DriverStepCard
      icon={CarFront}
      title="Driving Information"
      subtitle="Tell us about your vehicle and your driving licence."
      stepNumber={2}
      onSubmit={handleSubmit(onNext)}
      onBack={onBack}
      submitLabel="Next Step"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <DriverFormField label="Vehicle Type" inputId="driver-vehicle-type" isRequired error={errors.vehicleType?.message}>
          <select id="driver-vehicle-type" {...register('vehicleType')} className={DRIVER_INPUT_CLASSES}>
            <option value="" className="text-ink">
              Select vehicle type
            </option>
            {vehicleTypes.map((vehicleType) => (
              <option key={vehicleType} value={vehicleType} className="text-ink">
                {vehicleType}
              </option>
            ))}
          </select>
        </DriverFormField>
        <DriverFormField label="Vehicle Make & Model" inputId="driver-make-model" isRequired error={errors.vehicleMakeModel?.message}>
          <input id="driver-make-model" {...register('vehicleMakeModel')} placeholder="e.g. Mercedes E-Class" className={DRIVER_INPUT_CLASSES} />
        </DriverFormField>
        <DriverFormField label="Vehicle Colour" inputId="driver-colour" isRequired error={errors.vehicleColour?.message}>
          <input id="driver-colour" {...register('vehicleColour')} placeholder="e.g. Black" className={DRIVER_INPUT_CLASSES} />
        </DriverFormField>
        <DriverFormField label="Vehicle Year" inputId="driver-year" isRequired error={errors.vehicleYear?.message}>
          <input
            id="driver-year"
            inputMode="numeric"
            maxLength={4}
            {...register('vehicleYear')}
            placeholder="e.g. 2020"
            className={DRIVER_INPUT_CLASSES}
          />
        </DriverFormField>
        <DriverFormField label="Registration Number" inputId="driver-registration" isRequired error={errors.registrationNumber?.message}>
          <input id="driver-registration" {...register('registrationNumber')} placeholder="e.g. AB12 CDE" className={DRIVER_INPUT_CLASSES} />
        </DriverFormField>
        <DriverFormField label="Driving Licence Number" inputId="driver-licence" isRequired error={errors.licenceNumber?.message}>
          <input id="driver-licence" {...register('licenceNumber')} placeholder="Enter licence number" className={DRIVER_INPUT_CLASSES} />
        </DriverFormField>
      </div>
    </DriverStepCard>
  )
}
