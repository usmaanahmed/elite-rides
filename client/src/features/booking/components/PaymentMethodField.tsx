import { CreditCard } from 'lucide-react'
import type { UseFormRegisterReturn } from 'react-hook-form'

type PaymentMethodFieldProps = {
  // register('paymentMethod') from the form
  field: UseFormRegisterReturn
  showCard: boolean
  error?: string
}

const OPTION_CLASSES =
  'flex cursor-pointer items-center gap-3 rounded-2xl border border-line bg-surface-muted p-4 transition has-checked:border-accent has-checked:bg-accent-soft'

// Card is the only way to pay. The customer pays on Stripe's secure page after confirming
export function PaymentMethodField({ field, showCard, error }: PaymentMethodFieldProps) {
  return (
    <div>
      {showCard && (
        <label className={OPTION_CLASSES}>
          <input type="radio" value="pay_card" className="size-4 accent-accent" {...field} />
          <CreditCard className="size-5 text-accent" strokeWidth={1.75} />
          <span>
            <span className="block text-sm font-semibold text-ink">Pay by card</span>
            <span className="block text-xs text-muted">Secure online payment with Stripe (£ GBP)</span>
          </span>
        </label>
      )}
      {error && <p className="mt-2 text-sm font-medium text-danger">{error}</p>}
    </div>
  )
}
