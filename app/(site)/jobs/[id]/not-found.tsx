import { NotFoundView } from "@/components/shared/not-found-view"

export default function JobNotFound() {
  return (
    <NotFoundView
      title="Job not found"
      description="This job posting may have expired, been closed by the recruiter, or removed."
      homeHref="/jobs"
      homeLabel="Browse All Jobs"
      secondaryHref="/"
      secondaryLabel="Return Home"
    />
  )
}
