"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  CheckCircle2Icon,
  FileTextIcon,
  PlusIcon,
  UsersIcon,
  ZapIcon,
  type LucideIcon,
} from "lucide-react"

import { UserAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import type { ApplicationStatus } from "@/lib/applications-api"
import {
  fetchRecruiterSummary,
  type RecruiterSummary,
} from "@/lib/recruiter-applications-api"
import { cn } from "@/lib/utils"

type RecruiterOverviewProps = {
  name: string
}

const STATUS_BADGE: Record<
  ApplicationStatus,
  { label: string; className: string }
> = {
  applied: {
    label: "New",
    className: "border-blue-500/30 bg-blue-500/15 text-blue-300",
  },
  reviewing: {
    label: "Reviewing",
    className: "border-amber-500/30 bg-amber-500/15 text-amber-300",
  },
  shortlisted: {
    label: "Shortlisted",
    className: "border-sky-500/30 bg-sky-500/15 text-sky-300",
  },
  interview: {
    label: "Interviewing",
    className: "border-violet-500/30 bg-violet-500/15 text-violet-300",
  },
  offered: {
    label: "Offered",
    className: "border-emerald-500/30 bg-emerald-500/15 text-emerald-300",
  },
  rejected: {
    label: "Rejected",
    className: "border-red-500/30 bg-red-500/15 text-red-300",
  },
  withdrawn: {
    label: "Withdrawn",
    className: "border-zinc-700 bg-zinc-800/80 text-zinc-400",
  },
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  })
}

function OverviewStatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon
  label: string
  value: number
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex size-9 items-center justify-center rounded-lg border border-border bg-secondary/50 text-foreground">
        <Icon aria-hidden className="size-4" />
      </div>
      <p className="mt-5 text-xs font-medium text-muted-foreground sm:text-sm">
        {label}
      </p>
      <p className="mt-1.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        {value.toLocaleString("en-US")}
      </p>
    </div>
  )
}

function StatusPill({ status }: { status: ApplicationStatus }) {
  const badge = STATUS_BADGE[status]
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        badge.className
      )}
    >
      {badge.label}
    </span>
  )
}

export function RecruiterOverview({ name }: RecruiterOverviewProps) {
  const [summary, setSummary] = useState<RecruiterSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [retryTick, setRetryTick] = useState(0)

  useEffect(() => {
    let ignore = false

    fetchRecruiterSummary()
      .then((res) => {
        if (!ignore) {
          setSummary(res)
          setError(res === null)
          setLoading(false)
        }
      })
      .catch(() => {
        if (!ignore) {
          setError(true)
          setLoading(false)
        }
      })

    return () => {
      ignore = true
    }
  }, [retryTick])

  function handleRetry() {
    setLoading(true)
    setError(false)
    setRetryTick((t) => t + 1)
  }

  return (
    <div className="space-y-8 pb-16">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Welcome back, {name}
        </h1>
      </header>

      {loading ? (
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-36 animate-pulse rounded-xl border border-border bg-card/60"
              />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-xl border border-border bg-card/60" />
        </div>
      ) : error || !summary ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-center">
          <p className="text-sm font-medium text-foreground">
            Could not load recruiter overview metrics.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRetry}
            className="mt-3"
          >
            Try again
          </Button>
        </div>
      ) : (
        <>
          {/* 4 Stat Cards */}
          <section
            aria-label="Hiring overview"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <OverviewStatCard
              icon={FileTextIcon}
              label="Total Job Posts"
              value={summary.stats.totalJobPosts}
            />
            <OverviewStatCard
              icon={UsersIcon}
              label="Total Applicants"
              value={summary.stats.totalApplicants}
            />
            <OverviewStatCard
              icon={ZapIcon}
              label="Active Jobs"
              value={summary.stats.activeJobs}
            />
            <OverviewStatCard
              icon={CheckCircle2Icon}
              label="Jobs Closed"
              value={summary.stats.closedJobs}
            />
          </section>

          {/* Recent Applications */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-foreground sm:text-xl">
                Recent Applications
              </h2>
              <Link
                href="/dashboard/recruiter/applications"
                className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
              >
                View all
              </Link>
            </div>

            {summary.recent.length === 0 ? (
              <div className="rounded-xl border border-border bg-card p-8 text-center">
                <p className="text-sm font-medium text-foreground">
                  No applications received yet
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Recent candidate applications for your posted roles will appear
                  here.
                </p>
              </div>
            ) : (
              <>
                {/* Desktop & Tablet Table */}
                <div className="hidden overflow-hidden rounded-xl border border-border bg-card md:block">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-border bg-muted/30 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                        <tr>
                          <th className="px-5 py-3.5">Candidate Name</th>
                          <th className="px-5 py-3.5">Role</th>
                          <th className="px-5 py-3.5">Date Applied</th>
                          <th className="px-5 py-3.5">Experience</th>
                          <th className="px-5 py-3.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {summary.recent.map((app) => (
                          <tr
                            key={app.id}
                            className="transition-colors hover:bg-muted/20"
                          >
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <UserAvatar
                                  name={app.applicantName}
                                  image={app.applicantImage}
                                  className="size-8 shrink-0"
                                />
                                <Link
                                  href={`/profiles/${app.applicantId}?from=recruiter-applications`}
                                  className="font-medium text-foreground transition-colors hover:text-primary hover:underline"
                                >
                                  {app.applicantName}
                                </Link>
                              </div>
                            </td>
                            <td className="px-5 py-4 text-muted-foreground">
                              {app.jobTitle}
                            </td>
                            <td className="px-5 py-4 text-muted-foreground whitespace-nowrap">
                              {formatDate(app.createdAt)}
                            </td>
                            <td className="px-5 py-4 text-muted-foreground whitespace-nowrap">
                              {app.experience || "—"}
                            </td>
                            <td className="px-5 py-4 whitespace-nowrap">
                              <StatusPill status={app.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Mobile Cards */}
                <div className="space-y-3 md:hidden">
                  {summary.recent.map((app) => (
                    <div
                      key={app.id}
                      className="space-y-3 rounded-xl border border-border bg-card p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <UserAvatar
                            name={app.applicantName}
                            image={app.applicantImage}
                            className="size-9 shrink-0"
                          />
                          <div className="min-w-0">
                            <Link
                              href={`/profiles/${app.applicantId}?from=recruiter-applications`}
                              className="block truncate font-medium text-foreground hover:text-primary hover:underline"
                            >
                              {app.applicantName}
                            </Link>
                            <p className="truncate text-xs text-muted-foreground">
                              {app.jobTitle}
                            </p>
                          </div>
                        </div>
                        <StatusPill status={app.status} />
                      </div>

                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Applied {formatDate(app.createdAt)}</span>
                        {app.experience && <span>{app.experience}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
        </>
      )}

      {/* Floating Post Job Action Button */}
      <Link
        href="/dashboard/recruiter/jobs/new"
        aria-label="Post a new job"
        title="Post a new job"
        className="fixed right-5 bottom-5 z-30 flex size-13 items-center justify-center rounded-full bg-white text-black shadow-lg transition-transform hover:scale-105 hover:bg-white/90 sm:right-8 sm:bottom-8"
      >
        <PlusIcon aria-hidden className="size-6" />
      </Link>
    </div>
  )
}
