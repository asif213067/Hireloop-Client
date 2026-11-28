import { apiRequest } from "@/lib/api"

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
