import { apiRequest } from "@/lib/api"

// Single configurable page size for Admin Users & Jobs tables
export const ADMIN_PAGE_SIZE = 15

export type AdminPaginationMeta = {
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
}

export type AdminOverviewSummary = {
  totalUsers: number
  totalRecruiters: number
  totalCompanies: number
  totalJobs: number
  platformRevenueCents: number
  last30Days: {
    users: number
    recruiters: number
    jobs: number
    revenueCents: number
  }
}

export type AdminTransaction = {
  id: string
  transactionId: string
  userName: string
  userEmail: string
  userImage: string | null
  companyName: string
  planName: string
  paymentMethod?: string
  amountCents: number
  currency: string
  status: string
  createdAt: string
}

export type AdminOverviewData = {
  summary: AdminOverviewSummary
  recentTransactions: AdminTransaction[]
}

export async function fetchAdminOverview(): Promise<AdminOverviewData | null> {
  const res = await apiRequest("/api/admin/overview")
  const data = res.data as Partial<AdminOverviewData> | null
  if (
    res.status === 200 &&
    data &&
    data.summary &&
    Array.isArray(data.recentTransactions)
  ) {
    return {
      summary: data.summary,
      recentTransactions: data.recentTransactions,
    }
  }
  return null
}

export type AdminUserRoleFilter = "all" | "seeker" | "recruiter"

export type AdminUserItem = {
  id: string
  name: string
  email: string
  image: string | null
  role: "seeker" | "recruiter" | "admin"
  suspended: boolean
  createdAt: string
}

export type AdminUsersSummary = {
  totalUsers: number
  totalActiveUsers: number
  totalRecruiters: number
  suspendedAccounts: number
  newSignups24h: number
}

export type AdminUsersResponse = {
  summary: AdminUsersSummary
  pagination: AdminPaginationMeta
  users: AdminUserItem[]
}

export async function fetchAdminUsers(params?: {
  role?: AdminUserRoleFilter
  page?: number
  pageSize?: number
}): Promise<AdminUsersResponse | null> {
  const role = params?.role ?? "all"
  const page = params?.page ?? 1
  const pageSize = params?.pageSize ?? ADMIN_PAGE_SIZE

  const query = new URLSearchParams({
    role,
    page: String(page),
    pageSize: String(pageSize),
  })
  const res = await apiRequest(`/api/admin/users?${query.toString()}`)
  const data = res.data as Partial<AdminUsersResponse> | null
  if (
    res.status === 200 &&
    data &&
    data.summary &&
    data.pagination &&
    Array.isArray(data.users)
  ) {
    return {
      summary: data.summary,
      pagination: data.pagination,
      users: data.users,
    }
  }
  return null
}

export async function updateAdminUserRole(
  userId: string,
  role: "seeker" | "recruiter"
): Promise<AdminUserItem | null> {
  const res = await apiRequest(
    `/api/admin/users/${encodeURIComponent(userId)}/role`,
    { method: "PATCH", body: { role } }
  )
  const data = res.data as { user?: AdminUserItem } | null
  return res.status === 200 && data?.user ? data.user : null
}

export async function updateAdminUserStatus(
  userId: string,
  suspended: boolean
): Promise<AdminUserItem | null> {
  const res = await apiRequest(
    `/api/admin/users/${encodeURIComponent(userId)}/status`,
    { method: "PATCH", body: { suspended } }
  )
  const data = res.data as { user?: AdminUserItem } | null
  return res.status === 200 && data?.user ? data.user : null
}

export async function deleteAdminUser(userId: string): Promise<boolean> {
  const res = await apiRequest(
    `/api/admin/users/${encodeURIComponent(userId)}`,
    { method: "DELETE" }
  )
  return res.status === 204
}

export type AdminJobStatusFilter = "all" | "active" | "closed"

export type AdminJobItem = {
  id: string
  refCode: string
  title: string
  companyName: string
  category: string
  jobType: string
  isRemote: boolean
  status: "active" | "closed"
  createdAt: string
}

export type AdminJobsSummary = {
  totalJobs: number
  activeCount: number
  closedCount: number
  engagementRate: number
  jobsWithApps: number
  avgDaysOpen: number
  totalApplications: number
  applications30d: number
}

export type AdminJobsResponse = {
  summary: AdminJobsSummary
  pagination: AdminPaginationMeta
  jobs: AdminJobItem[]
}

export async function fetchAdminJobs(params: {
  status: AdminJobStatusFilter
  category: string
  page?: number
  pageSize?: number
}): Promise<AdminJobsResponse | null> {
  const query = new URLSearchParams({
    status: params.status,
    category: params.category,
    page: String(params.page ?? 1),
    pageSize: String(params.pageSize ?? ADMIN_PAGE_SIZE),
  })
  const res = await apiRequest(`/api/admin/jobs?${query.toString()}`)
  const data = res.data as Partial<AdminJobsResponse> | null
  if (
    res.status === 200 &&
    data &&
    data.summary &&
    data.pagination &&
    Array.isArray(data.jobs)
  ) {
    return {
      summary: data.summary,
      pagination: data.pagination,
      jobs: data.jobs,
    }
  }
  return null
}

export async function deleteAdminJob(jobId: string): Promise<boolean> {
  const res = await apiRequest(
    `/api/admin/jobs/${encodeURIComponent(jobId)}`,
    { method: "DELETE" }
  )
  return res.status === 204
}

export type AdminCompanyStatusFilter = "all" | "active" | "suspended"

export type AdminCompanyItem = {
  id: string
  name: string
  logo: string
  industry: string
  size: string
  location: string
  website: string
  description: string
  ownerName: string
  ownerEmail: string
  ownerImage: string | null
  suspended: boolean
  jobsCount: number
  createdAt: string
}

export type AdminCompaniesSummary = {
  totalCompanies: number
  activeCompanies: number
  companiesWithJobs: number
  recentlyAdded: number
}

export type AdminCompaniesResponse = {
  summary: AdminCompaniesSummary
  pagination: AdminPaginationMeta
  companies: AdminCompanyItem[]
}

export type AdminCompanyJobItem = {
  id: string
  title: string
  category: string
  jobType: string
  isRemote: boolean
  status: "active" | "closed"
  createdAt: string
}

export type AdminCompanyDetail = {
  company: AdminCompanyItem
  jobs: AdminCompanyJobItem[]
}

export async function fetchAdminCompanies(params: {
  q: string
  status: AdminCompanyStatusFilter
  industry: string
  page?: number
  pageSize?: number
}): Promise<AdminCompaniesResponse | null> {
  const query = new URLSearchParams({
    status: params.status,
    industry: params.industry,
    page: String(params.page ?? 1),
    pageSize: String(params.pageSize ?? ADMIN_PAGE_SIZE),
  })
  if (params.q.trim()) {
    query.set("q", params.q.trim())
  }
  const res = await apiRequest(`/api/admin/companies?${query.toString()}`)
  const data = res.data as Partial<AdminCompaniesResponse> | null
  if (
    res.status === 200 &&
    data &&
    data.summary &&
    data.pagination &&
    Array.isArray(data.companies)
  ) {
    return {
      summary: data.summary,
      pagination: data.pagination,
      companies: data.companies,
    }
  }
  return null
}

export async function fetchAdminCompanyDetail(
  companyId: string
): Promise<AdminCompanyDetail | null> {
  const res = await apiRequest(
    `/api/admin/companies/${encodeURIComponent(companyId)}`
  )
  const data = res.data as Partial<AdminCompanyDetail> | null
  if (res.status === 200 && data && data.company && Array.isArray(data.jobs)) {
    return {
      company: data.company,
      jobs: data.jobs,
    }
  }
  return null
}

export type AdminPaymentPlanFilter = "all" | "monthly" | "yearly"

export type AdminPaymentsSummary = {
  totalRevenueCents: number
  monthlyRevenueCents: number
  activeProUsers: number
  activeYearlyUsers: number
}

export type AdminPaymentsResponse = {
  summary: AdminPaymentsSummary
  pagination: AdminPaginationMeta
  transactions: AdminTransaction[]
}

export async function fetchAdminPayments(params: {
  plan: AdminPaymentPlanFilter
  page?: number
  pageSize?: number
}): Promise<AdminPaymentsResponse | null> {
  const query = new URLSearchParams({
    plan: params.plan,
    page: String(params.page ?? 1),
    pageSize: String(params.pageSize ?? ADMIN_PAGE_SIZE),
  })
  const res = await apiRequest(`/api/admin/payments?${query.toString()}`)
  const data = res.data as Partial<AdminPaymentsResponse> | null
  if (
    res.status === 200 &&
    data &&
    data.summary &&
    data.pagination &&
    Array.isArray(data.transactions)
  ) {
    return {
      summary: data.summary,
      pagination: data.pagination,
      transactions: data.transactions,
    }
  }
  return null
}
