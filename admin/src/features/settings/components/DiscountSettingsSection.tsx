import { useFormContext } from 'react-hook-form'
import { FormField } from '../../../shared/components/forms/FormField'
import { TextInput } from '../../../shared/components/inputs/TextInput'
import type { SettingsFormValues } from '../types/settings'
import { SettingsSection } from './SettingsSection'

// One discount in percent. It is taken off every fare across the whole system
export function DiscountSettingsSection() {
  const {
    register,
    formState: { errors },
  } = useFormContext<SettingsFormValues>()
  const discountErrors = errors.discount

  return (
    <SettingsSection title="Discount" description="One discount in percent, applied to every fare.">
      <FormField
        label="Discount"
        htmlFor="discountPercent"
        hint="Enter 0 for no discount."
        error={discountErrors?.percent?.message}
      >
        <TextInput
          id="discountPercent"
          inputMode="decimal"
          suffix="%"
          {...register('discount.percent')}
          hasError={!!discountErrors?.percent}
        />
      </FormField>
    </SettingsSection>
  )
}
