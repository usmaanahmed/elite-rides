import { useEffect } from 'react'
import { SiteFooter } from '../../../shared/components/layout/footer/SiteFooter'
import { SiteHeader } from '../../../shared/components/layout/SiteHeader'
import { COMPANY } from '../../../shared/constants/company'
import { SupplierRegistrationForm } from '../components/SupplierRegistrationForm'

// The "Register as a supplier" page (/register-as-supplier): a supplier fills in the company details and they are saved for the office
export function SupplierRegistrationPage() {
  // Start at the top of the page, and set the browser tab title
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    const previousTitle = document.title
    document.title = `Register as a Supplier | ${COMPANY.name}`
    return () => {
      document.title = previousTitle
    }
  }, [])

  return (
    <div className="relative isolate min-h-svh overflow-x-clip">
      {/* Same London photo background as the "Drive with us" page, with dark fades so the form stays easy to read */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-[url('/drive-with-us.png')] bg-cover bg-[left_bottom] bg-no-repeat lg:bg-[25%_bottom]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(10,11,14,0.92)_0%,rgba(10,11,14,0.7)_35%,rgba(10,11,14,0.6)_70%,rgba(10,11,14,0.9)_100%)]" />
      </div>
      <SiteHeader />
      <main className="mx-auto w-full max-w-[900px] px-4 pb-24 pt-10 sm:px-6 lg:pb-32">
        <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-bright">
          <span className="h-px w-8 bg-accent" />
          Suppliers Portal
        </p>
        <h1 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-white sm:text-5xl">
          Supplier Account <span className="text-accent">Registration</span>
        </h1>
        <p className="mt-6 mb-10 text-base text-white/80">
          Fill in your company details so you can be registered as a supplier with {COMPANY.name}.
        </p>
        <SupplierRegistrationForm />
      </main>
      <SiteFooter />
    </div>
  )
}
