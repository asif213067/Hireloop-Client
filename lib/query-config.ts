export const CACHE_TIMES = {
  ADMIN_OVERVIEW: 2 * 60 * 1000, // 2 minutes
  JOB_LISTINGS: 5 * 60 * 1000, // 5 minutes
  JOB_DETAILS: 5 * 60 * 1000, // 5 minutes
  PROFILE_SETTINGS: 5 * 60 * 1000, // 5 minutes
  DASHBOARD_LISTS: 2 * 60 * 1000, // 2 minutes
  PAYMENTS: 0, // On-demand fetching only
  NOTIFICATIONS_LIST: 30 * 1000, // 30 seconds
  NOTIFICATIONS_UNREAD: 30 * 1000, // 30 seconds
} as const

export const queryKeys = {
  admin: {
    all: ["admin"] as const,
    overview: (userId: string) => ["admin", "overview", userId] as const,
    users: (
      userId: string,
      params: { role: string; page: number; pageSize: number }
    ) => ["admin", "users", userId, params] as const,
    jobs: (
      userId: string,
      params: { status: string; category: string; page: number; pageSize: number }
    ) => ["admin", "jobs", userId, params] as const,
    companies: (
      userId: string,
      params: {
        q: string
        status: string
        industry: string
        page: number
        pageSize: number
      }
    ) => ["admin", "companies", userId, params] as const,
    companyDetail: (userId: string, companyId: string) =>
      ["admin", "company-detail", userId, companyId] as const,
    payments: (
      userId: string,
      params: { plan: string; page: number; pageSize: number }
    ) => ["admin", "payments", userId, params] as const,
  },
  recruiter: {
    all: ["recruiter"] as const,
    summary: (userId: string) => ["recruiter", "summary", userId] as const,
    jobs: (userId: string) => ["recruiter", "jobs", userId] as const,
    job: (userId: string, jobId: string) =>
      ["recruiter", "job", userId, jobId] as const,
    applications: (
      userId: string,
      params: { jobId: string; status: string; page: number }
    ) => ["recruiter", "applications", userId, params] as const,
  },
  seeker: {
    all: ["seeker"] as const,
    summary: (userId: string) => ["seeker", "summary", userId] as const,
    applications: (
      userId: string,
      params: { status: string; page: number }
    ) => ["seeker", "applications", userId, params] as const,
    savedJobs: (userId: string, params: { page: number }) =>
      ["seeker", "saved-jobs", userId, params] as const,
    billing: (userId: string) => ["seeker", "billing", userId] as const,
  },
  profile: {
    all: ["profile"] as const,
    me: (userId: string) => ["profile", "me", userId] as const,
  },
  notifications: {
    all: ["notifications"] as const,
    list: (userId: string, params: { page: number; limit: number }) =>
      ["notifications", "list", userId, params] as const,
    unreadCount: (userId: string) =>
      ["notifications", "unread-count", userId] as const,
  },
} as const
