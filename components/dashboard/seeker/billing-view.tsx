"use client"

import { useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import Link from "next/link"
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  RefreshCw,
  Sparkles,
  Zap,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import {
  cancelSubscription,
  fetchBillingHistory,
  reactivateSubscription,
  type BillingSummaryResponse,
} from "@/lib/payments-api"
import { CACHE_TIMES, queryKeys } from "@/lib/query-config"

const FREE_APPLICATION_LIMIT = 7

function formatCurrency(amountCents: number, currency = "usd") {
  return (amountCents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  })
}

function formatDate(isoDateString?: string | null) {
  if (!isoDateString) return "N/A"
  try {
    return new Date(isoDateString).toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    })
  } catch {
    return isoDateString
  }
}

function formatFullDateTime(isoDateString?: string | null) {
  if (!isoDateString) return "N/A"
  try {
    return new Date(isoDateString).toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  } catch {
    return isoDateString
  }
}

export function SeekerBillingView() {
  const queryClient = useQueryClient()
  const { data: session } = authClient.useSession()
  const userId = session?.user?.id ?? ""

  const [nowMs, setNowMs] = useState(() => Date.now())
  const [confirmingCancel, setConfirmingCancel] = useState(false)
  const [pendingAction, setPendingAction] = useState<
    "cancel" | "reactivate" | null
  >(null)
  const [showSwitchInfo, setShowSwitchInfo] = useState(false)
  const [showRefundInfo, setShowRefundInfo] = useState(false)
  const [actionFeedback, setActionFeedback] = useState<{
    type: "success" | "error"
    text: string
  } | null>(null)

  const {
    data = null,
    isPending: loading,
    isError: error,
    isFetching: refreshing,
    refetch,
  } = useQuery({
    queryKey: queryKeys.seeker.billing(userId),
    queryFn: async () => {
      const res = await fetchBillingHistory()
      if (!res) throw new Error("Failed to load billing history")
      setNowMs(Date.now())
      return res
    },
    enabled: Boolean(userId),
    staleTime: CACHE_TIMES.PAYMENTS,
    gcTime: 0,
    refetchOnWindowFocus: false,
  })

  const handleRefresh = async () => {
    await refetch()
  }

  const subscription = data?.subscription
  const payments = data?.payments ?? []
  const latestPayment = payments[0]

  const isPro = subscription?.plan === "pro"
  const isYearly = subscription?.billingInterval === "yearly"
  const isCanceledPending = Boolean(
    subscription?.cancelAtPeriodEnd || subscription?.status === "canceled"
  )

  const handleCancelSubscription = async () => {
    if (pendingAction || isCanceledPending) return
    setPendingAction("cancel")
    setActionFeedback(null)
    try {
      const result = await cancelSubscription()
      if (result.ok && result.subscription) {
        queryClient.setQueryData<BillingSummaryResponse>(
          queryKeys.seeker.billing(userId),
          (prev) =>
            prev ? { ...prev, subscription: result.subscription! } : prev
        )
        void queryClient.invalidateQueries({
          queryKey: queryKeys.notifications.all,
        })
        setConfirmingCancel(false)
        setActionFeedback({
          type: "success",
          text:
            result.message ||
            "Subscription renewal canceled. Your Pro access remains active until your current billing period ends.",
        })
      } else {
        setActionFeedback({
          type: "error",
          text: result.error || "Failed to cancel subscription.",
        })
      }
    } finally {
      setPendingAction(null)
    }
  }

  const handleReactivateSubscription = async () => {
    if (pendingAction || !isCanceledPending) return
    setPendingAction("reactivate")
    setActionFeedback(null)
    try {
      const result = await reactivateSubscription()
      if (result.ok && result.subscription) {
        queryClient.setQueryData<BillingSummaryResponse>(
          queryKeys.seeker.billing(userId),
          (prev) =>
            prev ? { ...prev, subscription: result.subscription! } : prev
        )
        void queryClient.invalidateQueries({
          queryKey: queryKeys.notifications.all,
        })
        setConfirmingCancel(false)
        setActionFeedback({
          type: "success",
          text:
            result.message ||
            "Subscription reactivated. Your plan will continue without interruption.",
        })
      } else {
        setActionFeedback({
          type: "error",
          text: result.error || "Failed to reactivate subscription.",
        })
      }
    } finally {
      setPendingAction(null)
    }
  }

  // Date calculations using backend validated values
  const purchaseDate =
    subscription?.currentPeriodStart || latestPayment?.createdAt || null

  const expirationDate = subscription?.currentPeriodEnd || null

  const periodEndMs = expirationDate ? new Date(expirationDate).getTime() : null
  const isValidEnd = periodEndMs !== null && !Number.isNaN(periodEndMs)

  const msRemaining = isValidEnd ? periodEndMs - nowMs : null

  const isExpired = msRemaining !== null && msRemaining <= 0

  // Calculate exact days and hours remaining
  const daysRemaining =
    msRemaining !== null && !isExpired
      ? Math.ceil(msRemaining / (1000 * 60 * 60 * 24))
      : 0

  const hoursRemaining =
    msRemaining !== null && !isExpired
      ? Math.max(1, Math.ceil(msRemaining / (1000 * 60 * 60)))
      : 0

  // Expiration warning triggers exactly ONE DAY (<= 24 hours) before plan expires
  const showExpirationWarning =
    isPro &&
    msRemaining !== null &&
    !isExpired &&
    msRemaining <= 24 * 60 * 60 * 1000

  const applicationsUsed = data?.usage?.applications?.count ?? 0
  const remainingApplications = Math.max(
    0,
    FREE_APPLICATION_LIMIT - applicationsUsed
  )
  const usagePercent = Math.min(
    100,
    Math.round((applicationsUsed / FREE_APPLICATION_LIMIT) * 100)
  )

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Subscription & Billing
          </h1>
          <p className="mt-1 text-sm text-[#a1a1aa]">
            Manage your subscription plan, monitor your monthly application
            allowance, and access payment receipts.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={loading || refreshing}
          className="self-start border-border bg-card/60 text-xs sm:self-auto"
        >
          <RefreshCw
            className={`mr-1.5 size-3.5 ${refreshing ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {loading ? (
        <div className="space-y-6">
          <div className="h-44 w-full animate-pulse rounded-2xl border border-white/5 bg-card/50" />
          <div className="h-64 w-full animate-pulse rounded-2xl border border-white/5 bg-card/50" />
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-red-500/30 bg-red-500/10 p-8 text-center">
          <AlertCircle className="size-8 text-red-400" />
          <div>
            <p className="text-base font-semibold text-white">
              Unable to load billing details
            </p>
            <p className="mt-1 text-xs text-red-200/80">
              Could not synchronize your subscription status with the server. Please try again.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
            className="border-red-500/40 bg-red-500/10 text-red-200 hover:bg-red-500/20"
          >
            <RefreshCw
              className={`mr-1.5 size-3.5 ${refreshing ? "animate-spin" : ""}`}
            />
            Retry
          </Button>
        </div>
      ) : (
        <>
          {/* Expiration warning: One day before the plan expires */}
          {showExpirationWarning && (
            <div className="flex flex-col gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/15 p-4 text-amber-200 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-400" />
                <div>
                  <p className="text-sm font-bold text-amber-300">
                    Subscription Expiring Soon · 1 Day Remaining
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-amber-200/90">
                    Your Pro subscription will expire in{" "}
                    <strong>
                      {hoursRemaining} hour{hoursRemaining === 1 ? "" : "s"}
                    </strong>{" "}
                    on{" "}
                    <strong className="text-white underline">
                      {formatFullDateTime(expirationDate)}
                    </strong>
                    . Renew now to keep unlimited applications and priority
                    candidate visibility active.
                  </p>
                </div>
              </div>

              <Link
                href="/checkout"
                className="inline-flex h-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 px-4 text-xs font-bold text-black transition-colors hover:bg-amber-400"
              >
                Renew Pro Plan
              </Link>
            </div>
          )}

          {/* Action Feedback Banner */}
          {actionFeedback && (
            <div
              className={`flex items-start gap-3 rounded-2xl border p-4 text-xs leading-relaxed ${
                actionFeedback.type === "success"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                  : "border-red-500/30 bg-red-500/10 text-red-200"
              }`}
            >
              <AlertCircle
                className={`mt-0.5 size-4 shrink-0 ${
                  actionFeedback.type === "success"
                    ? "text-emerald-400"
                    : "text-red-400"
                }`}
              />
              <span>{actionFeedback.text}</span>
            </div>
          )}

          {/* Canceled plan scheduled for expiration note */}
          {isPro &&
            isCanceledPending &&
            !showExpirationWarning && (
              <div className="flex items-center gap-3 rounded-2xl border border-blue-500/30 bg-blue-500/10 p-4 text-xs text-blue-200">
                <Clock className="size-4 shrink-0 text-blue-400" />
                <span>
                  Your subscription renewal has been canceled and will end on{" "}
                  <strong className="text-white">
                    {formatFullDateTime(expirationDate)}
                  </strong>{" "}
                  ({daysRemaining} {daysRemaining === 1 ? "day" : "days"} remaining).
                  You will continue to enjoy unlimited applications and all Pro perks
                  until the paid period concludes.
                </span>
              </div>
            )}

          {/* Subscription Status Card */}
          <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-semibold ${
                      isPro
                        ? showExpirationWarning
                          ? "animate-pulse border border-amber-500/40 bg-amber-500/20 text-amber-300"
                          : "border border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                        : subscription?.status === "expired"
                          ? "border border-red-500/30 bg-red-500/10 text-red-400"
                          : "border border-zinc-700 bg-zinc-800/80 text-zinc-300"
                    }`}
                  >
                    {isPro ? (
                      <>
                        {/* <Sparkles className="size-3 text-emerald-400" /> */}
                        {showExpirationWarning
                          ? "Expiring Soon"
                          : isCanceledPending
                            ? "Cancels at Period End"
                            : "Pro Plan Active"}
                      </>
                    ) : subscription?.status === "expired" ? (
                      "Pro Expired"
                    ) : (
                      "Free Tier"
                    )}
                  </span>

                  {isPro && (
                    <span className="rounded-md border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-[#a1a1aa]">
                      {isYearly
                        ? "Annual Billing ($182.40/yr)"
                        : "Monthly Billing ($19.00/mo)"}
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="text-xl font-bold text-white sm:text-2xl">
                    {isPro
                      ? isYearly
                        ? "Hireloop Pro (Yearly)"
                        : "Hireloop Pro (Monthly)"
                      : subscription?.status === "expired"
                        ? "Pro Subscription Expired"
                        : "Free Starter Plan"}
                  </h2>
                  <p className="mt-1 text-sm text-[#a1a1aa]">
                    {isPro
                      ? "You have unlimited monthly job applications and full premium candidate benefits unlocked."
                      : subscription?.status === "expired"
                        ? "Your Pro subscription has expired. Upgrade to reactivate unlimited job applications."
                        : "You are currently on the free tier with basic search and monthly application limits."}
                  </p>
                </div>

                {/* Purchase Date, Expiration Date & Remaining Days Grid */}
                {isPro && expirationDate && (
                  <div className="grid grid-cols-1 gap-3 border-t border-border/60 pt-3 text-xs sm:grid-cols-3 sm:gap-4">
                    {purchaseDate && (
                      <div className="flex items-center gap-2 text-[#888891]">
                        {/* <Calendar className="size-3.5 text-[#0070E0]" /> */}
                        <span>
                          Purchased:{" "}
                          <strong className="text-white">
                            {formatDate(purchaseDate)}
                          </strong>
                        </span>
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-[#888891]">
                      {/* <Clock className="size-3.5 text-emerald-400" /> */}
                      <span>
                        Expires:{" "}
                        <strong className="text-white">
                          {formatFullDateTime(expirationDate)}
                        </strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[#888891]">
                      <span className="size-1.5 rounded-full bg-emerald-400" />
                      <span>
                        Remaining:{" "}
                        <strong className="font-semibold text-white">
                          {daysRemaining > 1
                            ? `${daysRemaining} days`
                            : `${hoursRemaining} hour${hoursRemaining === 1 ? "" : "s"}`}
                        </strong>
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                {isPro ? (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowSwitchInfo((prev) => !prev)}
                      disabled={pendingAction !== null}
                      className="h-10 rounded-xl border-white/10 bg-white/5 px-4 text-xs font-semibold text-white hover:bg-white/10"
                    >
                      {isYearly ? "Switch to Monthly" : "Switch to Yearly"}
                    </Button>

                    {isCanceledPending && !isExpired ? (
                      <Button
                        type="button"
                        onClick={handleReactivateSubscription}
                        disabled={pendingAction !== null}
                        className="h-10 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-500"
                      >
                        {pendingAction === "reactivate"
                          ? "Reactivating..."
                          : "Reactivate Subscription"}
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setConfirmingCancel((prev) => !prev)}
                        disabled={pendingAction !== null}
                        className="h-10 rounded-xl border-red-500/30 bg-red-500/10 px-4 text-xs font-semibold text-red-300 hover:bg-red-500/20"
                      >
                        Cancel Subscription
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowRefundInfo((prev) => !prev)}
                      disabled={pendingAction !== null}
                      className="h-10 rounded-xl border-amber-500/30 bg-amber-500/10 px-4 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
                    >
                      Request Refund
                    </Button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/checkout"
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#0070E0] px-6 text-sm font-bold text-white shadow-md transition-colors hover:bg-[#3F90E5]"
                    >
                      <Zap className="size-4" />
                      <span>Upgrade to Pro · $19/mo</span>
                    </Link>

                    {payments.length > 0 && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowRefundInfo((prev) => !prev)}
                        className="h-11 rounded-xl border-amber-500/30 bg-amber-500/10 px-4 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
                      >
                        Request Refund
                      </Button>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Plan Switching Restriction Notice (Monthly <-> Yearly) */}
            {isPro && showSwitchInfo && (
              <div className="mt-5 rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 text-xs leading-relaxed text-blue-200">
                <p className="font-semibold text-white">
                  Switching to {isYearly ? "Pro Monthly ($19/mo)" : "Pro Yearly ($182.40/yr)"}
                </p>
                <p className="mt-1">
                  Your current <strong>{isYearly ? "Pro Yearly" : "Pro Monthly"}</strong>{" "}
                  subscription is still active until{" "}
                  <strong className="text-white">
                    {formatFullDateTime(expirationDate)}
                  </strong>
                  . You will not be charged for the new plan now, and your plan will not
                  switch automatically. Once your current subscription expires, you can
                  manually select and purchase{" "}
                  <strong>{isYearly ? "Pro Monthly" : "Pro Yearly"}</strong> from checkout.
                </p>
              </div>
            )}

            {/* Cancel Confirmation Prompt */}
            {isPro && confirmingCancel && !isCanceledPending && (
              <div className="mt-5 flex flex-col gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-200 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-red-300">
                    Confirm Subscription Cancellation
                  </p>
                  <p className="mt-1 leading-relaxed">
                    Canceling stops future renewals so you won&apos;t be charged again.
                    You will keep your Pro benefits until{" "}
                    <strong className="text-white">
                      {formatFullDateTime(expirationDate)}
                    </strong>
                    , after which your account will downgrade to Free.
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setConfirmingCancel(false)}
                    disabled={pendingAction !== null}
                    className="border-white/10 bg-white/5 text-xs text-white hover:bg-white/10"
                  >
                    Keep Plan
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleCancelSubscription}
                    disabled={pendingAction !== null}
                    className="bg-red-600 text-xs font-semibold text-white hover:bg-red-500"
                  >
                    {pendingAction === "cancel"
                      ? "Canceling..."
                      : "Confirm Cancellation"}
                  </Button>
                </div>
              </div>
            )}

            {/* Manual Refund / Contact Authority Information */}
            {showRefundInfo && (
              <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <p className="font-semibold text-amber-300">
                      Manual Refund & Authority Review Required
                    </p>
                    <p>
                      Refunds are <strong>not processed automatically</strong>. Clicking
                      Request Refund does not issue a refund or immediately cancel your
                      subscription.
                    </p>
                    <p>
                      To request a refund or cancellation review, please contact the
                      responsible HireLoop administration / support authority directly.
                      The authority will review your request and handle refund eligibility
                      and subscription cancellation as appropriate.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowRefundInfo(false)}
                    className="shrink-0 text-[11px] font-medium text-amber-300 hover:underline"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            {/* Free Tier Usage Tracker */}
            {!isPro && (
              <div className="mt-6 border-t border-border pt-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2 text-sm font-medium text-white">
                    <FileText className="size-4 text-[#0070E0]" />
                    <span>Monthly Job Applications Usage</span>
                  </div>
                  <span className="text-xs text-[#a1a1aa]">
                    <strong className="text-white">{applicationsUsed}</strong>{" "}
                    of <strong>{FREE_APPLICATION_LIMIT}</strong> applications
                    used this month ({remainingApplications} remaining)
                  </span>
                </div>

                {/* Progress bar */}
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className={`h-full transition-all duration-500 ${
                      applicationsUsed >= FREE_APPLICATION_LIMIT
                        ? "bg-red-500"
                        : applicationsUsed >= 5
                          ? "bg-amber-500"
                          : "bg-[#0070E0]"
                    }`}
                    style={{ width: `${usagePercent}%` }}
                  />
                </div>

                {applicationsUsed >= FREE_APPLICATION_LIMIT && (
                  <div className="mt-3 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                    <AlertCircle className="size-4 shrink-0 text-red-400" />
                    <span>
                      You have reached the free application limit for this
                      monthly cycle. Upgrade to Pro now to apply to unlimited
                      jobs immediately!
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Feature Highlights Grid */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-card/60 p-4">
              <div className="flex items-center gap-2 text-white">
                <CheckCircle2 className="size-4 text-emerald-400" />
                <span className="text-sm font-semibold">
                  Unlimited Applications
                </span>
              </div>
              <p className="mt-2 text-xs text-[#888891]">
                Apply to any job opening without hitting the 7-application
                monthly limit.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card/60 p-4">
              <div className="flex items-center gap-2 text-white">
                <CheckCircle2 className="size-4 text-emerald-400" />
                <span className="text-sm font-semibold">
                  Priority Candidate Badge
                </span>
              </div>
              <p className="mt-2 text-xs text-[#888891]">
                Distinguish your applications to recruiters with verified Pro
                status and top placement.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card/60 p-4">
              <div className="flex items-center gap-2 text-white">
                <CheckCircle2 className="size-4 text-emerald-400" />
                <span className="text-sm font-semibold">
                  20% Annual Discount
                </span>
              </div>
              <p className="mt-2 text-xs text-[#888891]">
                Save $45.60/year with the annual plan, paying only $15.20/month
                equivalent.
              </p>
            </div>
          </div>

          {/* Payment History Table */}
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="border-b border-border px-6 py-4">
              <div className="flex items-center gap-2">
                <CreditCard className="size-4 text-[#a1a1aa]" />
                <h3 className="text-base font-semibold text-white">
                  Billing History & Invoices
                </h3>
              </div>
            </div>

            {payments.length === 0 ? (
              <div className="p-10 text-center">
                <CreditCard className="mx-auto size-10 text-zinc-600" />
                <p className="mt-3 text-sm font-medium text-white">
                  No payment history yet
                </p>
                <p className="mt-1 text-xs text-[#888891]">
                  When you subscribe or renew your Pro membership, your invoices
                  and receipts will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border bg-zinc-900/50 text-xs font-semibold text-[#888891] uppercase">
                    <tr>
                      <th className="px-6 py-3">Date</th>
                      <th className="px-6 py-3">Description</th>
                      <th className="px-6 py-3">Amount</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {payments.map((p) => (
                      <tr
                        key={p.id}
                        className="transition-colors hover:bg-white/[0.02]"
                      >
                        <td className="px-6 py-4 text-xs whitespace-nowrap text-[#a1a1aa]">
                          {formatDate(p.createdAt)}
                        </td>
                        <td className="px-6 py-4 font-medium text-white">
                          {p.planName || "Hireloop Pro"}
                          {p.billingInterval && (
                            <span className="ml-2 text-xs text-[#888891] capitalize">
                              ({p.billingInterval})
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 font-semibold whitespace-nowrap text-white">
                          {formatCurrency(p.amount, p.currency)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                            <Check className="size-3" />
                            {p.status === "succeeded" ? "Paid" : p.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <Link
                            href={`/checkout/success?session_id=${encodeURIComponent(p.stripeSessionId)}`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#0070E0] hover:underline"
                          >
                            <span>View Receipt</span>
                            <ArrowRight className="size-3" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
