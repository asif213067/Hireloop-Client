"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { BellIcon, CheckCheckIcon, XIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { authClient } from "@/lib/auth-client"
import {
  deleteNotification,
  fetchNotifications,
  fetchUnreadNotificationCount,
  markAllNotificationsRead,
  markNotificationRead,
  type NotificationItem,
  type NotificationsResponse,
} from "@/lib/notifications-api"
import { CACHE_TIMES, queryKeys } from "@/lib/query-config"
import { cn } from "@/lib/utils"

function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(
    0,
    Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  )
  if (diffSec < 60) return "Just now"
  const mins = Math.floor(diffSec / 60)
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })
}

export function NotificationBell() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const { data: session } = authClient.useSession()
  const userId = session?.user?.id ?? ""

  const [open, setOpen] = useState(false)
  const [markingAll, setMarkingAll] = useState(false)

  const unreadQuery = useQuery({
    queryKey: queryKeys.notifications.unreadCount(userId),
    queryFn: async () => {
      const count = await fetchUnreadNotificationCount()
      if (count === null) throw new Error("Failed to load unread count")
      return count
    },
    enabled: Boolean(userId),
    staleTime: CACHE_TIMES.NOTIFICATIONS_UNREAD,
    refetchOnWindowFocus: true,
  })

  const listQuery = useQuery({
    queryKey: queryKeys.notifications.list(userId, { page: 1, limit: 15 }),
    queryFn: async () => {
      const res = await fetchNotifications(1, 15)
      if (!res) throw new Error("Failed to load notifications")
      return res
    },
    enabled: Boolean(userId) && open,
    staleTime: CACHE_TIMES.NOTIFICATIONS_LIST,
  })

  const unreadCount =
    listQuery.data?.unreadCount ?? unreadQuery.data ?? 0
  const items = listQuery.data?.notifications ?? []

  useEffect(() => {
    if (!open) return

    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open])

  function handleToggle() {
    const nextOpen = !open
    setOpen(nextOpen)
    if (nextOpen && userId) {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.list(userId, { page: 1, limit: 15 }),
      })
    }
  }

  async function handleMarkAllRead() {
    if (markingAll || unreadCount === 0 || !userId) return
    setMarkingAll(true)
    const ok = await markAllNotificationsRead()
    setMarkingAll(false)
    if (!ok) {
      toast.error("Could not mark notifications as read.")
      return
    }
    queryClient.setQueryData<number>(
      queryKeys.notifications.unreadCount(userId),
      0
    )
    queryClient.setQueryData<NotificationsResponse>(
      queryKeys.notifications.list(userId, { page: 1, limit: 15 }),
      (prev) =>
        prev
          ? {
              ...prev,
              unreadCount: 0,
              notifications: prev.notifications.map((entry) => ({
                ...entry,
                isRead: true,
              })),
            }
          : prev
    )
  }

  async function handleItemClick(item: NotificationItem) {
    if (!item.isRead && userId) {
      queryClient.setQueryData<number>(
        queryKeys.notifications.unreadCount(userId),
        (prev) => Math.max(0, (prev ?? unreadCount) - 1)
      )
      queryClient.setQueryData<NotificationsResponse>(
        queryKeys.notifications.list(userId, { page: 1, limit: 15 }),
        (prev) =>
          prev
            ? {
                ...prev,
                unreadCount: Math.max(0, prev.unreadCount - 1),
                notifications: prev.notifications.map((entry) =>
                  entry.id === item.id ? { ...entry, isRead: true } : entry
                ),
              }
            : prev
      )
      const ok = await markNotificationRead(item.id)
      if (!ok) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.notifications.all,
        })
      }
    }
    setOpen(false)
    if (item.link) {
      router.push(item.link)
    }
  }

  async function handleDeleteItem(
    event: React.MouseEvent,
    item: NotificationItem
  ) {
    event.stopPropagation()
    if (!userId) return
    const ok = await deleteNotification(item.id)
    if (!ok) {
      toast.error("Could not remove notification.")
      return
    }
    if (!item.isRead) {
      queryClient.setQueryData<number>(
        queryKeys.notifications.unreadCount(userId),
        (prev) => Math.max(0, (prev ?? unreadCount) - 1)
      )
    }
    queryClient.setQueryData<NotificationsResponse>(
      queryKeys.notifications.list(userId, { page: 1, limit: 15 }),
      (prev) =>
        prev
          ? {
              ...prev,
              unreadCount: item.isRead
                ? prev.unreadCount
                : Math.max(0, prev.unreadCount - 1),
              notifications: prev.notifications.filter(
                (entry) => entry.id !== item.id
              ),
            }
          : prev
    )
  }

  const badgeLabel = unreadCount > 9 ? "9+" : String(unreadCount)

  return (
    <div ref={containerRef} className="relative">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={handleToggle}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={
          unreadCount > 0
            ? `Notifications (${unreadCount} unread)`
            : "Notifications"
        }
        className="relative size-11"
      >
        <BellIcon aria-hidden className="size-4" />
        {unreadCount > 0 && (
          <span
            aria-hidden
            className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground ring-2 ring-background"
          >
            {badgeLabel}
          </span>
        )}
      </Button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 z-50 mt-2 w-[calc(100vw-2rem)] max-w-96 overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-xl"
        >
          <div className="flex items-center justify-between gap-2 px-4 py-3">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-foreground">
                Notifications
              </h2>
              {unreadCount > 0 && (
                <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-medium text-primary">
                  {unreadCount} new
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => void handleMarkAllRead()}
              disabled={markingAll || unreadCount === 0}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground disabled:cursor-default disabled:opacity-40"
            >
              <CheckCheckIcon aria-hidden className="size-3.5" />
              Mark all as read
            </button>
          </div>

          <Separator />

          <div className="max-h-96 overflow-y-auto overscroll-contain">
            {listQuery.isPending ? (
              <div className="space-y-2 p-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-14 animate-pulse rounded-lg bg-secondary/50"
                  />
                ))}
              </div>
            ) : listQuery.isError ? (
              <div className="p-6 text-center">
                <p className="text-xs text-muted-foreground">
                  Could not load notifications right now.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void listQuery.refetch()}
                  className="mt-2.5 h-8 text-xs"
                >
                  Retry
                </Button>
              </div>
            ) : items.length === 0 ? (
              <div className="p-8 text-center">
                <BellIcon
                  aria-hidden
                  className="mx-auto size-6 text-muted-foreground/60"
                />
                <p className="mt-2 text-sm font-medium text-foreground">
                  No notifications
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  You&apos;re all caught up.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border/60">
                {items.map((item) => (
                  <li key={item.id}>
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => void handleItemClick(item)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault()
                          void handleItemClick(item)
                        }
                      }}
                      className={cn(
                        "group flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition-colors outline-none hover:bg-accent/50 focus-visible:bg-accent/60",
                        !item.isRead && "bg-primary/[0.06]"
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "mt-1.5 size-2 shrink-0 rounded-full",
                          item.isRead ? "bg-transparent" : "bg-primary"
                        )}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className={cn(
                              "truncate text-xs font-semibold",
                              item.isRead
                                ? "text-foreground/85"
                                : "text-foreground"
                            )}
                          >
                            {item.title}
                          </p>
                          <span className="shrink-0 text-[11px] text-muted-foreground">
                            {formatRelativeTime(item.createdAt)}
                          </span>
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                          {item.message}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label="Remove notification"
                        onClick={(e) => void handleDeleteItem(e, item)}
                        className="mt-0.5 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground/70 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-accent hover:text-foreground focus-visible:opacity-100"
                      >
                        <XIcon aria-hidden className="size-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
