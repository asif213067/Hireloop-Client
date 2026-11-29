"use client"

import { useEffect, useState } from "react"
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  BriefcaseIcon,
  Building2Icon,
  CalendarPlusIcon,
  CheckCircle2Icon,
  EyeIcon,
  SearchIcon,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"

import { AdminCompanyDetailDialog } from "@/components/dashboard/admin/admin-company-detail-dialog"
import { AdminPagination } from "@/components/dashboard/admin/admin-pagination"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"
import {
  ADMIN_PAGE_SIZE,
  fetchAdminCompanies,
  fetchAdminCompanyDetail,
  updateAdminUserStatus,
  type AdminCompanyDetail,
  type AdminCompanyItem,
  type AdminCompanyStatusFilter,
} from "@/lib/admin-api"
import { COMPANY_INDUSTRIES } from "@/lib/profile-api"
import { CACHE_TIMES, queryKeys } from "@/lib/query-config"

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  })
}

function CompanyStatCard({
  icon: Icon,
  label,
  value,
  hint,
  hintClassName = "text-muted-foreground",
}: {
  icon: LucideIcon
  label: string
  value: number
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
        {value.toLocaleString("en-US")}
      </p>
      <p className={`mt-2 text-xs font-medium ${hintClassName}`}>{hint}</p>
    </div>
  )
}

export function AdminCompaniesView() {
  const queryClient = useQueryClient()
  const { data: session } = authClient.useSession()
  const userId = session?.user?.id ?? ""

  const [searchInput, setSearchInput] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] =
    useState<AdminCompanyStatusFilter>("all")
  const [industryFilter, setIndustryFilter] = useState("all")
  const [page, setPage] = useState(1)
  const [busyId, setBusyId] = useState<string | null>(null)

  const [detailOpen, setDetailOpen] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detail, setDetail] = useState<AdminCompanyDetail | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1)
      setSearchQuery(searchInput.trim())
    }, 300)
    return () => clearTimeout(timer)
  }, [searchInput])

  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: queryKeys.admin.companies(userId, {
      q: searchQuery,
      status: statusFilter,
      industry: industryFilter,
      page,
      pageSize: ADMIN_PAGE_SIZE,
    }),
    queryFn: async () => {
      const res = await fetchAdminCompanies({
        q: searchQuery,
        status: statusFilter,
        industry: industryFilter,
        page,
        pageSize: ADMIN_PAGE_SIZE,
      })
      if (!res) throw new Error("Failed to load companies")
      return res
    },
    enabled: Boolean(userId),
    staleTime: CACHE_TIMES.DASHBOARD_LISTS,
    placeholderData: keepPreviousData,
  })

  function handleStatusChange(next: AdminCompanyStatusFilter) {
    setPage(1)
    setStatusFilter(next)
  }

  function handleIndustryChange(next: string) {
    setPage(1)
    setIndustryFilter(next)
  }

  function handlePageChange(nextPage: number) {
    setPage(nextPage)
  }

  async function handleViewCompany(companyId: string) {
    setDetailOpen(true)
    const cached = queryClient.getQueryData<AdminCompanyDetail>(
      queryKeys.admin.companyDetail(userId, companyId)
    )
    if (cached) {
      setDetail(cached)
      setDetailLoading(false)
      return
    }
    setDetailLoading(true)
    setDetail(null)
    const res = await fetchAdminCompanyDetail(companyId)
    setDetailLoading(false)
    if (!res) {
      setDetailOpen(false)
      toast.error("Could not load company details.")
      return
    }
    queryClient.setQueryData(
      queryKeys.admin.companyDetail(userId, companyId),
      res
    )
    setDetail(res)
  }

  async function handleToggleStatus(company: AdminCompanyItem) {
    if (busyId) return
    const nextSuspended = !company.suspended
    setBusyId(company.id)
    try {
      const updated = await updateAdminUserStatus(company.id, nextSuspended)
      if (!updated) {
        toast.error("Could not update company status.")
        return
      }
      toast.success(
        nextSuspended
          ? `Suspended ${company.name}`
          : `Activated ${company.name}`
      )
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin.all })
    } finally {
      setBusyId(null)
    }
  }

  const summary = data?.summary
  const companies = data?.companies ?? []

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Manage Companies
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Discover, review, and manage recruiter-created company profiles.
        </p>
      </header>

      {isPending && !data ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-xl border border-border bg-card/60"
              />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-xl border border-border bg-card/60" />
        </div>
      ) : isError || !data || !summary ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-center">
          <p className="text-sm font-medium text-foreground">
            Could not load companies right now.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            className="mt-3"
          >
            Try again
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <CompanyStatCard
              icon={Building2Icon}
              label="Total Companies"
              value={summary.totalCompanies}
              hint="Registered company profiles"
            />
            <CompanyStatCard
              icon={CheckCircle2Icon}
              label="Active Companies"
              value={summary.activeCompanies}
              hint="In good standing"
              hintClassName="text-emerald-400"
            />
            <CompanyStatCard
              icon={BriefcaseIcon}
              label="Companies with Jobs"
              value={summary.companiesWithJobs}
              hint="Currently hiring or posted"
              hintClassName="text-primary"
            />
            <CompanyStatCard
              icon={CalendarPlusIcon}
              label="Recently Added"
              value={summary.recentlyAdded}
              hint="Joined in last 30 days"
              hintClassName="text-amber-400"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <SearchIcon
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search company, location, or owner..."
                className="h-10 rounded-lg border-border bg-card pl-9 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:flex sm:flex-wrap sm:items-center">
              <select
                aria-label="Filter by company status"
                value={statusFilter}
                onChange={(e) =>
                  handleStatusChange(e.target.value as AdminCompanyStatusFilter)
                }
                className="h-10 rounded-lg border border-border bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>

              <select
                aria-label="Filter by industry"
                value={industryFilter}
                onChange={(e) => handleIndustryChange(e.target.value)}
                className="h-10 rounded-lg border border-border bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="all">All Industries</option>
                {COMPANY_INDUSTRIES.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <section className="rounded-xl border border-border bg-card">
            {companies.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm text-muted-foreground">
                  No companies match the selected filters.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border/70 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                      <th className="px-5 py-3.5">Company</th>
                      <th className="px-4 py-3.5">Industry</th>
                      <th className="px-4 py-3.5">Location</th>
                      <th className="px-4 py-3.5">Recruiter / Owner</th>
                      <th className="px-4 py-3.5">Jobs</th>
                      <th className="px-4 py-3.5">Registered</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {companies.map((company) => {
                      const isBusy = busyId === company.id
                      return (
                        <tr
                          key={company.id}
                          className="transition-colors hover:bg-secondary/25"
                        >
                          <td className="px-5 py-3.5">
                            <button
                              type="button"
                              onClick={() => handleViewCompany(company.id)}
                              className="flex min-w-0 cursor-pointer items-center gap-3 text-left outline-none hover:text-primary"
                            >
                              <UserAvatar
                                name={company.name}
                                image={company.logo || null}
                                className="size-9 shrink-0 rounded-lg text-xs"
                              />
                              <div className="min-w-0">
                                <p className="truncate font-medium text-foreground">
                                  {company.name}
                                </p>
                                {company.size && (
                                  <p className="truncate text-xs text-muted-foreground">
                                    {company.size}
                                  </p>
                                )}
                              </div>
                            </button>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="inline-flex items-center rounded-full border border-border bg-secondary/60 px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                              {company.industry || "—"}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-xs text-muted-foreground">
                            {company.location || "—"}
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="truncate text-xs font-medium text-foreground">
                              {company.ownerName}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {company.ownerEmail}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 font-medium text-foreground">
                            {company.jobsCount}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-muted-foreground">
                            {formatDate(company.createdAt)}
                          </td>
                          <td className="px-4 py-3.5">
                            {company.suspended ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/15 px-2.5 py-0.5 text-xs font-medium text-red-400">
                                <span className="size-1.5 rounded-full bg-red-400" />
                                Suspended
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                                <span className="size-1.5 rounded-full bg-emerald-400" />
                                Active
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex items-center justify-end gap-3 text-xs font-medium">
                              <button
                                type="button"
                                onClick={() => handleViewCompany(company.id)}
                                aria-label={`View ${company.name}`}
                                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                              >
                                <EyeIcon aria-hidden className="size-4" />
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleToggleStatus(company)}
                                className={
                                  company.suspended
                                    ? "cursor-pointer text-emerald-400 transition-colors hover:text-emerald-300 disabled:opacity-50"
                                    : "cursor-pointer text-red-400 transition-colors hover:text-red-300 disabled:opacity-50"
                                }
                              >
                                {company.suspended ? "Activate" : "Suspend"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <AdminPagination
              pagination={data.pagination}
              onPageChange={handlePageChange}
              disabled={isFetching || busyId !== null}
            />
          </section>
        </>
      )}

      <AdminCompanyDetailDialog
        open={detailOpen}
        loading={detailLoading}
        detail={detail}
        onOpenChange={setDetailOpen}
      />
    </div>
  )
}
