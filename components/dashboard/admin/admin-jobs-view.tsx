"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ClockIcon,
  EyeIcon,
  MailIcon,
  Trash2Icon,
  TrendingUpIcon,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"

import { AdminPagination } from "@/components/dashboard/admin/admin-pagination"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  ADMIN_PAGE_SIZE,
  deleteAdminJob,
  fetchAdminJobs,
  type AdminJobItem,
  type AdminJobStatusFilter,
  type AdminJobsResponse,
} from "@/lib/admin-api"
import { CATEGORIES, getJobTypeLabel } from "@/lib/jobs"
import { cn } from "@/lib/utils"

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  })
}

function JobStatCard({
  icon: Icon,
  label,
  value,
  hint,
  hintClassName = "text-muted-foreground",
}: {
  icon: LucideIcon
  label: string
  value: string
  hint: string
  hintClassName?: string
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground sm:text-sm">
        <Icon aria-hidden className="size-4" />
        <span>{label}</span>
      </div>
      <p className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        {value}
      </p>
      <p className={cn("mt-2 text-xs font-medium", hintClassName)}>{hint}</p>
    </div>
  )
}

export function AdminJobsView() {
  const [statusFilter, setStatusFilter] = useState<AdminJobStatusFilter>("all")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [page, setPage] = useState(1)
  const [data, setData] = useState<AdminJobsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [retryTick, setRetryTick] = useState(0)
  const [deleteTarget, setDeleteTarget] = useState<AdminJobItem | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let ignore = false

    fetchAdminJobs({
      status: statusFilter,
      category: categoryFilter,
      page,
      pageSize: ADMIN_PAGE_SIZE,
    })
      .then((res) => {
        if (!ignore) {
          setData(res)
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
  }, [statusFilter, categoryFilter, page, retryTick])

  function handleStatusChange(next: AdminJobStatusFilter) {
    setLoading(true)
    setError(false)
    setPage(1)
    setStatusFilter(next)
  }

  function handleCategoryChange(next: string) {
    setLoading(true)
    setError(false)
    setPage(1)
    setCategoryFilter(next)
  }

  function handlePageChange(nextPage: number) {
    setLoading(true)
    setError(false)
    setPage(nextPage)
  }

  function handleRetry() {
    setLoading(true)
    setError(false)
    setRetryTick((t) => t + 1)
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || deleting) return
    setDeleting(true)
    try {
      const ok = await deleteAdminJob(deleteTarget.id)
      if (!ok) {
        toast.error("Could not delete job.")
        return
      }
      toast.success(`Deleted "${deleteTarget.title}"`)
      setDeleteTarget(null)
      setRetryTick((t) => t + 1)
    } finally {
      setDeleting(false)
    }
  }

  const summary = data?.summary
  const jobsList = data?.jobs ?? []

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Manage Jobs
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Oversee all active listings and historical job posts across the
          platform.
        </p>
      </header>

      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-xl border border-border bg-card/60"
              />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-xl border border-border bg-card/60" />
        </div>
      ) : error || !data || !summary ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-center">
          <p className="text-sm font-medium text-foreground">
            Could not load jobs right now.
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
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <JobStatCard
              icon={TrendingUpIcon}
              label="Engagement Rate"
              value={`${summary.engagementRate}%`}
              hint={`${summary.jobsWithApps} of ${summary.totalJobs} jobs with applications`}
              hintClassName="text-emerald-400"
            />
            <JobStatCard
              icon={ClockIcon}
              label="Avg. Time to Fill"
              value={`${summary.avgDaysOpen} Days`}
              hint="Average listing age across view"
            />
            <JobStatCard
              icon={MailIcon}
              label="Total Applications"
              value={summary.totalApplications.toLocaleString("en-US")}
              hint={`+${summary.applications30d} in last 30 days`}
              hintClassName="text-amber-400"
            />
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="grid grid-cols-1 gap-3 sm:flex sm:flex-wrap sm:items-end">
              <div>
                <label
                  htmlFor="admin-job-status"
                  className="mb-1.5 block text-xs font-medium text-muted-foreground"
                >
                  Status
                </label>
                <select
                  id="admin-job-status"
                  value={statusFilter}
                  onChange={(e) =>
                    handleStatusChange(e.target.value as AdminJobStatusFilter)
                  }
                  className="h-10 w-full min-w-44 rounded-lg border border-border bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:w-auto"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="admin-job-category"
                  className="mb-1.5 block text-xs font-medium text-muted-foreground"
                >
                  Category
                </label>
                <select
                  id="admin-job-category"
                  value={categoryFilter}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="h-10 w-full min-w-48 rounded-lg border border-border bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:w-auto"
                >
                  <option value="all">All Categories</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="inline-flex w-fit items-center rounded-lg border border-border bg-card p-1 text-xs font-medium">
              <button
                type="button"
                onClick={() =>
                  handleStatusChange(statusFilter === "active" ? "all" : "active")
                }
                className={cn(
                  "cursor-pointer rounded-md px-3 py-1.5 transition-colors",
                  statusFilter === "active"
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Active ({summary.activeCount})
              </button>
              <button
                type="button"
                onClick={() =>
                  handleStatusChange(statusFilter === "closed" ? "all" : "closed")
                }
                className={cn(
                  "cursor-pointer rounded-md px-3 py-1.5 transition-colors",
                  statusFilter === "closed"
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Closed ({summary.closedCount})
              </button>
            </div>
          </div>

          <section className="rounded-xl border border-border bg-card">
            {jobsList.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm text-muted-foreground">
                  No jobs match the selected filters.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border/70 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                      <th className="px-5 py-3.5">Title</th>
                      <th className="px-4 py-3.5">Company</th>
                      <th className="px-4 py-3.5">Category</th>
                      <th className="px-4 py-3.5">Type</th>
                      <th className="px-4 py-3.5">Date Posted</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {jobsList.map((job) => (
                      <tr
                        key={job.id}
                        className="transition-colors hover:bg-secondary/25"
                      >
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-foreground">
                            {job.title}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Ref: {job.refCode}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <span
                              aria-hidden
                              className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-xs font-semibold text-secondary-foreground"
                            >
                              {job.companyName.charAt(0).toUpperCase()}
                            </span>
                            <span className="truncate text-foreground">
                              {job.companyName}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center rounded-full border border-border bg-secondary/60 px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                            {job.category}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-muted-foreground">
                          {job.isRemote
                            ? `${getJobTypeLabel(job.jobType)} • Remote`
                            : getJobTypeLabel(job.jobType)}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-muted-foreground">
                          {formatDate(job.createdAt)}
                        </td>
                        <td className="px-4 py-3.5">
                          {job.status === "active" ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                              <span className="size-1.5 rounded-full bg-emerald-400" />
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                              <span className="size-1.5 rounded-full bg-muted-foreground" />
                              Closed
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <Link
                              href={`/jobs/${job.id}`}
                              aria-label={`View ${job.title}`}
                              className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                            >
                              <EyeIcon aria-hidden className="size-4" />
                            </Link>
                            <button
                              type="button"
                              aria-label={`Delete ${job.title}`}
                              onClick={() => setDeleteTarget(job)}
                              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/15 hover:text-destructive"
                            >
                              <Trash2Icon aria-hidden className="size-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <AdminPagination
              pagination={data.pagination}
              onPageChange={handlePageChange}
              disabled={loading || deleting}
            />
          </section>
        </>
      )}

      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete job listing?</DialogTitle>
            <DialogDescription>
              {deleteTarget
                ? `This will permanently remove "${deleteTarget.title}" at ${deleteTarget.companyName}. This action cannot be undone.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={handleConfirmDelete}
            >
              {deleting ? "Deleting..." : "Delete Job"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
