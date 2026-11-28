import Link from "next/link"
import {
  ArrowRightIcon,
  BriefcaseIcon,
  MapPinIcon,
  WalletIcon,
} from "lucide-react"

import {
  formatCompensation,
  getJobTypeLabel,
  type LandingJob,
} from "@/lib/jobs"

function isNewJob(createdAt: string): boolean {
  return Date.now() - new Date(createdAt).getTime() < 3 * 24 * 60 * 60 * 1000
}

export function LatestJobCard({ job }: { job: LandingJob }) {
  const hasSalary = job.salaryMin !== null || job.salaryMax !== null
  const isNew = isNewJob(job.createdAt)
  const salaryLabel = hasSalary ? formatCompensation(job) : "Not specified"
  const arrangementLabel = job.isRemote
    ? "Remote"
    : getJobTypeLabel(job.jobType)
  const locationLabel = job.location ?? "Remote"

  return (
    <article className="group relative flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div
              aria-hidden
              className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-sm font-semibold text-secondary-foreground"
            >
              {job.companyName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-muted-foreground">
                {job.companyName}
              </p>
              <h3 className="truncate text-base font-semibold text-foreground sm:text-lg">
                <Link
                  href={`/jobs/${job.id}`}
                  className="outline-none after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
                >
                  {job.title}
                </Link>
              </h3>
            </div>
          </div>

          {isNew && (
            <span className="shrink-0 rounded-full border border-highlight/30 bg-highlight/10 px-2.5 py-0.5 text-[11px] font-medium text-highlight">
              New
            </span>
          )}
        </div>

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {job.summary || `${job.category} role at ${job.companyName}.`}
        </p>

        <ul className="mt-4 flex flex-wrap gap-2 text-xs text-muted-foreground">
          <li className="inline-flex items-center gap-1 rounded-md border border-border bg-background/60 px-2.5 py-1">
            <MapPinIcon aria-hidden className="size-3.5 shrink-0" />
            <span className="truncate max-w-[9rem]">{locationLabel}</span>
          </li>
          <li className="inline-flex items-center gap-1 rounded-md border border-border bg-background/60 px-2.5 py-1">
            <BriefcaseIcon aria-hidden className="size-3.5 shrink-0" />
            <span>{arrangementLabel}</span>
          </li>
          <li className="inline-flex items-center gap-1 rounded-md border border-border bg-background/60 px-2.5 py-1">
            <WalletIcon aria-hidden className="size-3.5 shrink-0" />
            <span>{salaryLabel}</span>
          </li>
        </ul>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
        <span className="truncate text-xs text-muted-foreground">
          {job.category}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary">
          Apply Now
          <ArrowRightIcon
            aria-hidden
            className="size-4 transition-transform group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </article>
  )
}
