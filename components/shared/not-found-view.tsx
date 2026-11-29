"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeftIcon, CompassIcon, HomeIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

type NotFoundViewProps = {
  code?: string
  title?: string
  description?: string
  homeHref?: string
  homeLabel?: string
  secondaryHref?: string
  secondaryLabel?: string
}

export function NotFoundView({
  code = "404",
  title = "Page not found",
  description = "The page or resource you're looking for doesn't exist, was moved, or is no longer available.",
  homeHref = "/",
  homeLabel = "Return Home",
  secondaryHref,
  secondaryLabel,
}: NotFoundViewProps) {
  const router = useRouter()

  return (
    <div className="flex min-h-[65vh] items-center justify-center px-4 py-12 sm:px-6">
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-card p-6 text-center shadow-lg sm:p-10">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 left-1/2 size-48 -translate-x-1/2 rounded-full bg-primary/15 blur-3xl"
        />

        <div className="relative">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary">
            <CompassIcon aria-hidden className="size-7" strokeWidth={1.75} />
          </div>

          <p className="mt-5 font-mono text-xs font-semibold tracking-[0.2em] text-primary uppercase">
            Error {code}
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {title}
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              className="h-10 rounded-lg border-border bg-background/60 px-4 text-sm font-medium"
            >
              <ArrowLeftIcon aria-hidden className="mr-1.5 size-4" />
              Go Back
            </Button>

            <Link
              href={homeHref}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <HomeIcon aria-hidden className="size-4" />
              {homeLabel}
            </Link>

            {secondaryHref && secondaryLabel && (
              <Link
                href={secondaryHref}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {secondaryLabel}
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
