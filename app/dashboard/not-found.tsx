import { NotFoundView } from "@/components/shared/not-found-view"

export default function DashboardNotFound() {
  return (
    <NotFoundView
      title="Dashboard page not found"
      description="This dashboard section doesn't exist or you may not have access to it."
      homeHref="/dashboard"
      homeLabel="Back to Dashboard"
      secondaryHref="/"
      secondaryLabel="Return Home"
    />
  )
}
