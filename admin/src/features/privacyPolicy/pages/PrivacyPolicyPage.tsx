import { Button } from '../../../shared/components/buttons/Button'
import { Alert } from '../../../shared/components/feedback/Alert'
import { PrivacyPolicyForm } from '../components/PrivacyPolicyForm'
import { usePrivacyPolicy } from '../hooks/usePrivacyPolicy'

// The Privacy Policy page: loads the saved sections, then shows the form
export function PrivacyPolicyPage() {
  const privacyPolicyQuery = usePrivacyPolicy()

  if (privacyPolicyQuery.isPending) {
    return <div className="h-64 animate-pulse rounded-2xl bg-surface-muted" />
  }

  if (privacyPolicyQuery.isError) {
    return (
      <div className="space-y-3">
        <Alert variant="error" title="Privacy Policy could not be loaded" description={privacyPolicyQuery.error.message} />
        <Button variant="secondary" onClick={() => privacyPolicyQuery.refetch()} isLoading={privacyPolicyQuery.isFetching}>
          Try again
        </Button>
      </div>
    )
  }

  return <PrivacyPolicyForm privacyPolicy={privacyPolicyQuery.data} />
}
