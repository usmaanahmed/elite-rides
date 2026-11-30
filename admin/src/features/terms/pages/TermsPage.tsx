import { Button } from '../../../shared/components/buttons/Button'
import { Alert } from '../../../shared/components/feedback/Alert'
import { TermsForm } from '../components/TermsForm'
import { useTerms } from '../hooks/useTerms'

// The Terms & Conditions page: loads the saved sections, then shows the form
export function TermsPage() {
  const termsQuery = useTerms()

  if (termsQuery.isPending) {
    return <div className="h-64 animate-pulse rounded-2xl bg-surface-muted" />
  }

  if (termsQuery.isError) {
    return (
      <div className="space-y-3">
        <Alert variant="error" title="Terms & Conditions could not be loaded" description={termsQuery.error.message} />
        <Button variant="secondary" onClick={() => termsQuery.refetch()} isLoading={termsQuery.isFetching}>
          Try again
        </Button>
      </div>
    )
  }

  return <TermsForm terms={termsQuery.data} />
}
