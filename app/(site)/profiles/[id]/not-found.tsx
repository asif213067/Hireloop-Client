import { NotFoundView } from "@/components/shared/not-found-view"

export default function ProfileNotFound() {
  return (
    <NotFoundView
      title="Profile not found"
      description="This candidate profile is unavailable or no longer exists."
      homeHref="/jobs"
      homeLabel="Browse Jobs"
      secondaryHref="/"
      secondaryLabel="Return Home"
    />
  )
}
