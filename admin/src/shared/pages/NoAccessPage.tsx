import { ShieldAlert } from 'lucide-react'
import { Card } from '../components/cards/Card'

// Shown when the person's role does not allow them to open this page
export function NoAccessPage() {
  return (
    <Card className="flex flex-col items-center py-16 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-danger-soft text-danger">
        <ShieldAlert className="size-7" strokeWidth={1.75} />
      </span>
      <h1 className="mt-4 text-xl font-semibold text-ink">No access</h1>
      <p className="mt-1.5 text-sm text-muted">Your role does not allow you to open this page. Ask an admin for access.</p>
    </Card>
  )
}
