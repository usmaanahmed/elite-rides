import { ArrowLeft, CreditCard } from 'lucide-react'
import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { COMPANY } from '../../../shared/constants/company'
import { formatMoney } from '../../../shared/utils/formatMoney'
import { BookingPageLayout } from '../components/BookingPageLayout'
import { ConfirmationHelpCard } from '../components/ConfirmationHelpCard'
import { ConfirmationHero } from '../components/ConfirmationHero'
import { ConfirmationPaymentCard } from '../components/ConfirmationPaymentCard'
import { ConfirmationSkeleton } from '../components/ConfirmationSkeleton'
import { ConfirmationTripCard } from '../components/ConfirmationTripCard'
import { useBookingByReference, usePublicSettings, useStartCardPayment } from '../hooks/usePublicData'
import { buildSuccessRedirectUrl } from '../utils/buildSuccessRedirectUrl'
import { getBookingStatusText } from '../utils/getBookingStatusText'

// The thank-you page. The link has the booking's secret code (?ref=...), so the page can be
// refreshed or bookmarked, and Stripe sends the customer back here after paying (&payment=done or cancelled).
export function BookingConfirmationPage() {
  const [searchParams] = useSearchParams()
  const reference = searchParams.get('ref') || ''
  // "done" = just paid on Stripe, "cancelled" = left Stripe without paying, "" = not coming from Stripe
  const paymentResult = searchParams.get('payment') || ''
  const hasJustPaid = paymentResult === 'done'

  const bookingQuery = useBookingByReference(reference, hasJustPaid)
  const settingsQuery = usePublicSettings()
  const startPayment = useStartCardPayment()
  // True while the browser is on its way to Stripe's payment page
  const [isOpeningPayment, setIsOpeningPayment] = useState(false)

  const booking = bookingQuery.data
  const settings = settingsQuery.data

  // After a card payment, the office's own "thank you" page (if set) is shown once the payment is confirmed
  useEffect(() => {
    if (!booking || !settings || !hasJustPaid || booking.canPayByCard) {
      return
    }
    if (settings.bookingSuccessRedirectUrl === '') {
      return
    }
    const redirectUrl = buildSuccessRedirectUrl(settings.bookingSuccessRedirectUrl, booking)
    if (redirectUrl) {
      window.location.assign(redirectUrl)
    }
  }, [booking, settings, hasJustPaid])

  if (reference === '') {
    return (
      <BookingPageLayout>
        <MessageCard title="Thank you, your booking has been received">
          If you have any questions, call us on{' '}
          <a href={COMPANY.phoneLink} className="font-semibold text-white hover:text-accent-bright">
            {COMPANY.phoneDisplay}
          </a>
          .
        </MessageCard>
      </BookingPageLayout>
    )
  }

  if (bookingQuery.isPending) {
    return (
      <BookingPageLayout>
        <ConfirmationSkeleton />
      </BookingPageLayout>
    )
  }

  if (bookingQuery.isError) {
    return (
      <BookingPageLayout>
        <MessageCard title="We couldn't find this booking">
          Please check the link, or call us on{' '}
          <a href={COMPANY.phoneLink} className="font-semibold text-white hover:text-accent-bright">
            {COMPANY.phoneDisplay}
          </a>{' '}
          with your booking number.
        </MessageCard>
      </BookingPageLayout>
    )
  }

  const loadedBooking = bookingQuery.data
  // Paid on Stripe, but our server hasn't been told yet: don't offer to pay again
  const isCheckingPayment = hasJustPaid && loadedBooking.canPayByCard
  const statusText = getBookingStatusText(loadedBooking, isCheckingPayment)
  const showPayButton = loadedBooking.canPayByCard && !isCheckingPayment

  function handlePayNow(): void {
    startPayment.mutate(reference, {
      onSuccess: (result) => {
        setIsOpeningPayment(true)
        window.location.assign(result.checkoutUrl)
      },
    })
  }

  let payButtonLabel = `Pay ${formatMoney(loadedBooking.balanceDue)} now`
  if (startPayment.isPending || isOpeningPayment) {
    payButtonLabel = 'Opening secure payment…'
  }

  return (
    <BookingPageLayout>
      <div className="pt-6 sm:pt-10">
        <ConfirmationHero
          statusText={statusText}
          bookingNumber={loadedBooking.bookingNumber}
          customerName={loadedBooking.customerName}
        >
          {paymentResult === 'cancelled' && showPayButton && (
            <p className="mt-6 text-sm font-medium text-red-400">Your payment was not completed.</p>
          )}
          {showPayButton && (
            <div className="mt-6">
              <button
                type="button"
                onClick={handlePayNow}
                disabled={startPayment.isPending || isOpeningPayment}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-accent-bright to-accent px-7 text-sm font-semibold text-white shadow-[0_16px_40px_-12px_rgba(252,98,3,0.75)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <CreditCard className="size-4" strokeWidth={2} />
                {payButtonLabel}
              </button>
            </div>
          )}
          {startPayment.isError && <p className="mt-3 text-sm font-medium text-red-400">{startPayment.error.message}</p>}
        </ConfirmationHero>

        <div className="mx-auto mt-14 grid max-w-5xl gap-5 [animation-delay:150ms] motion-safe:animate-rise-in lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:items-start">
          <ConfirmationTripCard booking={loadedBooking} />
          <div className="space-y-5">
            <ConfirmationPaymentCard booking={loadedBooking} />
            <ConfirmationHelpCard />
          </div>
        </div>

        <div className="mx-auto mt-10 flex max-w-5xl flex-col items-center gap-4 text-center">
          <p className="text-sm text-white/50">Bookmark this page to check your booking at any time.</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 transition hover:text-white"
          >
            <ArrowLeft className="size-4" strokeWidth={2} />
            Back to home
          </Link>
        </div>
      </div>
    </BookingPageLayout>
  )
}

type MessageCardProps = {
  title: string
  children: ReactNode
}

// Simple centred glass card for the "no link" and "not found" cases
function MessageCard({ title, children }: MessageCardProps) {
  return (
    <div className="mx-auto mt-10 max-w-xl rounded-[28px] border border-white/10 bg-white/[0.03] p-8 text-center backdrop-blur">
      <h1 className="text-2xl font-semibold tracking-[-0.02em] text-white">{title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-white/60">{children}</p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent-bright transition hover:text-white"
      >
        <ArrowLeft className="size-4" strokeWidth={2} />
        Back to home
      </Link>
    </div>
  )
}
