"use client"

import Link from "next/link"
import { ExternalLinkIcon, MapPinIcon, UsersIcon } from "lucide-react"

import { UserAvatar } from "@/components/shared/user-avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import type { AdminCompanyDetail } from "@/lib/admin-api"
import { getJobTypeLabel } from "@/lib/jobs"

type AdminCompanyDetailDialogProps = {
  open: boolean
  loading: boolean
  detail: AdminCompanyDetail | null
  onOpenChange: (open: boolean) => void
}

export function AdminCompanyDetailDialog({
  open,
  loading,
  detail,
  onOpenChange,
}: AdminCompanyDetailDialogProps) {
  const company = detail?.company

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        {loading || !company ? (
          <div className="space-y-4 py-4">
            <DialogHeader>
              <DialogTitle>Loading company profile...</DialogTitle>
              <DialogDescription>
                Fetching company details and associated job listings.
              </DialogDescription>
            </DialogHeader>
            <div className="h-32 animate-pulse rounded-xl bg-secondary/50" />
          </div>
        ) : (
          <div className="space-y-5">
            <DialogHeader>
              <div className="flex items-start gap-3.5">
                <UserAvatar
                  name={company.name}
                  image={company.logo || null}
                  className="size-12 shrink-0 rounded-xl text-base"
                />
                <div className="min-w-0">
                  <DialogTitle className="text-lg">{company.name}</DialogTitle>
                  <DialogDescription className="mt-0.5">
                    {company.industry}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
              {company.location && (
                <span className="inline-flex items-center gap-1 rounded-md border border-border bg-secondary/40 px-2.5 py-1">
                  <MapPinIcon aria-hidden className="size-3.5" />
                  {company.location}
                </span>
              )}
              {company.size && (
                <span className="inline-flex items-center gap-1 rounded-md border border-border bg-secondary/40 px-2.5 py-1">
                  <UsersIcon aria-hidden className="size-3.5" />
                  {company.size}
                </span>
              )}
              {company.website && (
                <a
                  href={company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-border bg-secondary/40 px-2.5 py-1 text-primary hover:underline"
                >
                  <span>{company.website.replace(/^https?:\/\//, "")}</span>
                  <ExternalLinkIcon aria-hidden className="size-3" />
                </a>
              )}
            </div>

            {company.description && (
              <div>
                <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  About Company
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-foreground/90">
                  {company.description}
                </p>
              </div>
            )}

            <Separator />

            <div>
              <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Recruiter / Owner
              </h3>
              <div className="mt-2.5 flex items-center justify-between gap-3 rounded-lg border border-border bg-background/60 p-3">
                <div className="flex min-w-0 items-center gap-3">
                  <UserAvatar
                    name={company.ownerName}
                    image={company.ownerImage}
                    className="size-9 shrink-0 text-xs"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {company.ownerName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {company.ownerEmail}
                    </p>
                  </div>
                </div>
                <span
                  className={
                    company.suspended
                      ? "rounded-full border border-red-500/30 bg-red-500/15 px-2.5 py-0.5 text-xs font-medium text-red-400"
                      : "rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-400"
                  }
                >
                  {company.suspended ? "Suspended" : "Active"}
                </span>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Job Listings ({detail.jobs.length})
              </h3>
              {detail.jobs.length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  No jobs posted by this company yet.
                </p>
              ) : (
                <ul className="mt-2.5 space-y-2">
                  {detail.jobs.map((job) => (
                    <li
                      key={job.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background/60 px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/jobs/${job.id}`}
                          className="truncate text-sm font-medium text-foreground hover:text-primary hover:underline"
                        >
                          {job.title}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {job.category} • {getJobTypeLabel(job.jobType)}
                          {job.isRemote ? " • Remote" : ""}
                        </p>
                      </div>
                      <span
                        className={
                          job.status === "active"
                            ? "shrink-0 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-400"
                            : "shrink-0 rounded-full border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                        }
                      >
                        {job.status === "active" ? "Active" : "Closed"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
