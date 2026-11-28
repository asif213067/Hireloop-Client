"use client"

import { useEffect, useState } from "react"
import {
  Building2Icon,
  CalendarIcon,
  DownloadIcon,
  UsersIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"

import { AdminPagination } from "@/components/dashboard/admin/admin-pagination"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import {
  ADMIN_PAGE_SIZE,
  fetchAdminPayments,
  type AdminPaymentPlanFilter,
  type AdminPaymentsResponse,
} from "@/lib/admin-api"

function formatCurrency(cents: number, currency = "usd"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100)
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  })
}

function PaymentStatCard({
  icon: Icon,
  label,
  value,
  hint,
  hintClassName = "text-emerald-400",
}: {
  icon: LucideIcon
  label: string
  value: string
  hint: string
  hintClassName?: string
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex size-9 items-center justify-center rounded-lg border border-border bg-secondary/50 text-foreground">
          <Icon aria-hidden className="size-4" />
        </div>
        <span className={`text-xs font-medium ${hintClassName}`}>{hint}</span>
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

function PaymentStatusPill({ status }: { status: string }) {
  const normalized = status.toLowerCase()
  if (normalized === "succeeded" || normalized === "paid") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
        <span className="size-1.5 rounded-full bg-emerald-400" />
        Success
      </span>
    )
  }
  if (normalized === "pending") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-400">
        <span className="size-1.5 rounded-full bg-amber-400" />
        Pending
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/15 px-2.5 py-0.5 text-xs font-medium text-red-400">
      <span className="size-1.5 rounded-full bg-red-400" />
      Failed
    </span>
  )
}

export function AdminPaymentsView() {
  const [planFilter, setPlanFilter] = useState<AdminPaymentPlanFilter>("all")
  const [page, setPage] = useState(1)
  const [data, setData] = useState<AdminPaymentsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [retryTick, setRetryTick] = useState(0)

  useEffect(() => {
    let ignore = false

    fetchAdminPayments({
      plan: planFilter,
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
  }, [planFilter, page, retryTick])

  function handlePlanChange(next: AdminPaymentPlanFilter) {
    setLoading(true)
    setError(false)
    setPage(1)
    setPlanFilter(next)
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

  function handleExportCsv() {
    if (!data || data.transactions.length === 0) {
      toast.error("No transactions to export.")
      return
    }
    const rows = [
      ["User Email", "Plan", "Amount", "Method", "Transaction ID", "Date", "Status"],
      ...data.transactions.map((tx) => [
        tx.userEmail,
        tx.planName,
        formatCurrency(tx.amountCents, tx.currency),
        tx.paymentMethod || "Stripe",
        tx.transactionId,
        tx.createdAt,
        tx.status,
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
    link.download = `hireloop-payments-${planFilter}-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
    toast.success("Payments CSV exported")
  }

  const summary = data?.summary
  const transactions = data?.transactions ?? []

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Payments & Subscriptions
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Comprehensive overview of platform revenue and active subscriptions.
        </p>
      </header>

      {loading && !data ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-36 animate-pulse rounded-xl border border-border bg-card/60"
              />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-xl border border-border bg-card/60" />
        </div>
      ) : error || !data || !summary ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-center">
          <p className="text-sm font-medium text-foreground">
            Could not load payments right now.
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <PaymentStatCard
              icon={WalletIcon}
              label="Total Revenue"
              value={formatCurrency(summary.totalRevenueCents)}
              hint="All-time"
            />
            <PaymentStatCard
              icon={CalendarIcon}
              label="Monthly Revenue"
              value={formatCurrency(summary.monthlyRevenueCents)}
              hint="Last 30 days"
            />
            <PaymentStatCard
              icon={UsersIcon}
              label="Active Pro Users"
              value={summary.activeProUsers.toLocaleString("en-US")}
              hint="Active plans"
              hintClassName="text-amber-400"
            />
            <PaymentStatCard
              icon={Building2Icon}
              label="Yearly Subscribers"
              value={summary.activeYearlyUsers.toLocaleString("en-US")}
              hint="Annual Pro"
            />
          </div>

          <section className="rounded-xl border border-border bg-card">
            <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-base font-semibold text-foreground sm:text-lg">
                Recent Transactions
              </h2>

              <div className="flex flex-wrap items-center gap-2.5">
                <label htmlFor="admin-plan-filter" className="sr-only">
                  Filter by plan
                </label>
                <select
                  id="admin-plan-filter"
                  value={planFilter}
                  onChange={(e) =>
                    handlePlanChange(e.target.value as AdminPaymentPlanFilter)
                  }
                  className="h-9 rounded-lg border border-border bg-background/60 px-3 text-xs font-medium text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="all">All Plans</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>

                <Button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={loading || transactions.length === 0}
                  className="h-9 rounded-lg bg-white px-3.5 text-xs font-semibold text-black hover:bg-white/90"
                >
                  <DownloadIcon aria-hidden className="mr-1.5 size-3.5" />
                  Export CSV
                </Button>
              </div>
            </div>

            {transactions.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm text-muted-foreground">
                  No transactions match the selected plan filter.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border/70 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                      <th className="px-5 py-3.5">User Email</th>
                      <th className="px-4 py-3.5">Plan</th>
                      <th className="px-4 py-3.5">Amount</th>
                      <th className="px-4 py-3.5">Date</th>
                      <th className="px-4 py-3.5">Method</th>
                      <th className="px-4 py-3.5">Transaction ID</th>
                      <th className="px-5 py-3.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {transactions.map((tx) => (
                      <tr
                        key={tx.id}
                        className="transition-colors hover:bg-secondary/25"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex min-w-0 items-center gap-3">
                            <UserAvatar
                              name={tx.userName}
                              image={tx.userImage}
                              className="size-8 shrink-0 text-xs"
                            />
                            <span className="truncate font-medium text-foreground">
                              {tx.userEmail}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center rounded-full border border-border bg-secondary/60 px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                            {tx.planName}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-medium text-foreground">
                          {formatCurrency(tx.amountCents, tx.currency)}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-muted-foreground">
                          {formatDate(tx.createdAt)}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-muted-foreground">
                          {tx.paymentMethod || "Stripe"}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-muted-foreground">
                          {tx.transactionId}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <PaymentStatusPill status={tx.status} />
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
              disabled={loading}
            />
          </section>
        </>
      )}
    </div>
  )
}
