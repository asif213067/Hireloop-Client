import { apiRequest } from "@/lib/api"

export type NotificationItem = {
  id: string
  recipientRole: "seeker" | "recruiter" | "admin"
  title: string
  message: string
  type: string
  link: string | null
  isRead: boolean
  createdAt: string
}

export type NotificationsResponse = {
  notifications: NotificationItem[]
  unreadCount: number
  pagination: {
    page: number
    limit: number
    totalItems: number
    totalPages: number
  }
}

export async function fetchNotifications(
  page = 1,
  limit = 15
): Promise<NotificationsResponse | null> {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  })
  const res = await apiRequest(`/api/notifications?${query.toString()}`)
  const data = res.data as Partial<NotificationsResponse> | null
  if (
    res.status === 200 &&
    data &&
    Array.isArray(data.notifications) &&
    typeof data.unreadCount === "number" &&
    data.pagination
  ) {
    return {
      notifications: data.notifications,
      unreadCount: data.unreadCount,
      pagination: data.pagination,
    }
  }
  return null
}

export async function fetchUnreadNotificationCount(): Promise<number | null> {
  const res = await apiRequest("/api/notifications/unread-count")
  const data = res.data as { unreadCount?: number } | null
  if (res.status === 200 && typeof data?.unreadCount === "number") {
    return data.unreadCount
  }
  return null
}

export async function markNotificationRead(id: string): Promise<boolean> {
  const res = await apiRequest(
    `/api/notifications/${encodeURIComponent(id)}/read`,
    { method: "PATCH" }
  )
  return res.status === 200
}

export async function markAllNotificationsRead(): Promise<boolean> {
  const res = await apiRequest("/api/notifications/read-all", {
    method: "PATCH",
  })
  return res.status === 200
}

export async function deleteNotification(id: string): Promise<boolean> {
  const res = await apiRequest(`/api/notifications/${encodeURIComponent(id)}`, {
    method: "DELETE",
  })
  return res.status === 204
}
