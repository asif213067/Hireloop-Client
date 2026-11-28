"use client"

import { useEffect, useState } from "react"
import {
  BriefcaseIcon,
  Building2Icon,
  CalendarIcon,
  DownloadIcon,
  UserCheckIcon,
  UsersIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"

import { UserAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import {
  fetchAdminOverview,
  type AdminOverviewData,
} from "@/lib/admin-api"
import { cn } from "@/lib/utils"

function formatCurrency(cents: number, currency = "usd"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100)
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
}

function AdminStatCard({
  icon: Icon,
  label,
  value,
  deltaLabel,
}: {
  icon: LucideIcon
  label: string
  value: string
  deltaLabel: string
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex size-9 items-center justify-center rounded-lg border border-border bg-secondary/50 text-foreground">
          <Icon aria-hidden className="size-4" />
        </div>
        <span className="text-xs font-medium text-emerald-400">
          {deltaLabel}
        </span>
      </div>
      <p className="mt-5 text-xs font-medium text-muted-foreground sm:text-sm">
        {label}
      </p>
      <p className="mt-1.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        {value}
      </p>
    </div>
  )
}

function TransactionStatus({ status }: { status: string }) {
  const normalized = status.toLowerCase()
  if (normalized === "succeeded" || normalized === "paid") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
        <span className="size-1.5 rounded-full bg-emerald-400" />
        Success
      </span>
    )
  }
  if (normalized === "pending") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400">
        <span className="size-1.5 rounded-full bg-amber-400" />
        Pending
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-400">
      <span className="size-1.5 rounded-full bg-red-400" />
      Failed
    </span>
  )
}

export function AdminOverview() {
  const [data, setData] = useState<AdminOverviewData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [retryTick, setRetryTick] = useState(0)

  useEffect(() => {
    let ignore = false

    fetchAdminOverview()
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
  }, [retryTick])

  function handleRetry() {
    setLoading(true)
    setError(false)
    setRetryTick((t) => t + 1)
  }

  function handleExportReport() {
    if (!data) return
    const rows = [
      ["Transaction ID", "User", "Email", "Company", "Plan", "Amount", "Status", "Date"],
      ...data.recentTransactions.map((tx) => [
        tx.transactionId,
        tx.userName,
        tx.userEmail,
        tx.companyName,
        tx.planName,
        formatCurrency(tx.amountCents, tx.currency),
        tx.status,
        tx.createdAt,
      ]),
    ]
    const csv = rows
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `hireloop-admin-report-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
    toast.success("Admin report exported")
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-14 animate-pulse rounded-xl bg-card/60" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-xl border border-border bg-card/60"
            />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-xl border border-border bg-card/60" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-center">
        <p className="text-sm font-medium text-foreground">
          Could not load admin overview right now.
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
    )
  }

  const { summary, recentTransactions } = data

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Real-time platform performance and growth metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground">
            <CalendarIcon aria-hidden className="size-3.5 text-muted-foreground" />
            Last 30 Days
          </span>
          <Button
            type="button"
            onClick={handleExportReport}
            className="h-9 rounded-lg bg-white px-3.5 text-xs font-semibold text-black hover:bg-white/90"
          >
            <DownloadIcon aria-hidden className="mr-1.5 size-3.5" />
            Export Report
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <AdminStatCard
          icon={UsersIcon}
          label="Total Users"
          value={summary.totalUsers.toLocaleString("en-US")}
          deltaLabel={`+${summary.last30Days.users} / 30d`}
        />
        <AdminStatCard
          icon={UserCheckIcon}
          label="Total Recruiters"
          value={summary.totalRecruiters.toLocaleString("en-US")}
          deltaLabel={`+${summary.last30Days.recruiters} / 30d`}
        />
        <AdminStatCard
          icon={Building2Icon}
          label="Total Companies"
          value={summary.totalCompanies.toLocaleString("en-US")}
          deltaLabel="Verified"
        />
        <AdminStatCard
          icon={BriefcaseIcon}
          label="Jobs Posted"
          value={summary.totalJobs.toLocaleString("en-US")}
          deltaLabel={`+${summary.last30Days.jobs} / 30d`}
        />
        <AdminStatCard
          icon={WalletIcon}
          label="Platform Revenue"
          value={formatCurrency(summary.platformRevenueCents)}
          deltaLabel={`+${formatCurrency(summary.last30Days.revenueCents)}`}
        />
      </div>

      <section className="rounded-xl border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            Recent Subscription Transactions
          </h2>
          <button
            type="button"
            onClick={() =>
              toast("Full payments log will be available in the Payments tab.")
            }
            className="cursor-pointer text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            View All Activity
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-muted-foreground">
              No subscription transactions recorded yet.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-border/70 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                  <th className="px-5 py-3">User / Recruiter</th>
                  <th className="px-4 py-3">Plan Type</th>
                  <th className="px-4 py-3">Transaction ID</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-5 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {recentTransactions.map((tx) => (
                  <tr
                    key={tx.id}
                    className={cn(
                      "transition-colors hover:bg-secondary/25"
                    )}
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex min-w-0 items-center gap-3">
                        <UserAvatar
                          name={tx.userName}
                          image={tx.userImage}
                          className="size-8 shrink-0 text-xs"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">
                            {tx.userEmail}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {tx.companyName || tx.userName}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center rounded-full border border-border bg-secondary/60 px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                        {tx.planName}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-muted-foreground">
                      {tx.transactionId}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-foreground">
                      {formatCurrency(tx.amountCents, tx.currency)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {formatDateTime(tx.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <TransactionStatus status={tx.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
