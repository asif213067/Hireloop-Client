import { NotFoundView } from "@/components/shared/not-found-view"

export default function GlobalNotFound() {
  return (
    <NotFoundView
      title="Page not found"
      description="The page you're looking for doesn't exist or may have been moved."
      homeHref="/"
      homeLabel="Return Home"
      secondaryHref="/jobs"
      secondaryLabel="Browse Jobs"
    />
  )
}
