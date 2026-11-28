"use client"

import { useEffect, useState } from "react"
import { BriefcaseIcon, ShieldIcon, UserIcon } from "lucide-react"
import { toast } from "sonner"

import { AdminPagination } from "@/components/dashboard/admin/admin-pagination"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  ADMIN_PAGE_SIZE,
  deleteAdminUser,
  fetchAdminUsers,
  updateAdminUserRole,
  updateAdminUserStatus,
  type AdminUserItem,
  type AdminUserRoleFilter,
  type AdminUsersResponse,
} from "@/lib/admin-api"

function formatJoinDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  })
}

function RoleBadge({ role }: { role: AdminUserItem["role"] }) {
  if (role === "recruiter") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/15 px-2.5 py-0.5 text-xs font-medium text-primary">
        <BriefcaseIcon aria-hidden className="size-3" />
        Recruiter
      </span>
    )
  }
  if (role === "admin") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-300">
        <ShieldIcon aria-hidden className="size-3" />
        Admin
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/70 px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
      <UserIcon aria-hidden className="size-3" />
      Seeker
    </span>
  )
}

function StatusBadge({ suspended }: { suspended: boolean }) {
  if (suspended) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/15 px-2.5 py-0.5 text-xs font-medium text-red-400">
        <span className="size-1.5 rounded-full bg-red-400" />
        Suspended
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
      <span className="size-1.5 rounded-full bg-emerald-400" />
      Active
    </span>
  )
}

function SummaryCard({
  label,
  value,
  hint,
  hintClassName = "text-muted-foreground",
}: {
  label: string
  value: number
  hint: string
  hintClassName?: string
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <p className="text-xs font-medium text-muted-foreground sm:text-sm">
        {label}
      </p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        {value.toLocaleString("en-US")}
      </p>
      <p className={`mt-2 text-xs font-medium ${hintClassName}`}>{hint}</p>
    </div>
  )
}

export function AdminUsersView({ currentUserId }: { currentUserId: string }) {
  const [roleFilter, setRoleFilter] = useState<AdminUserRoleFilter>("all")
  const [page, setPage] = useState(1)
  const [data, setData] = useState<AdminUsersResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [retryTick, setRetryTick] = useState(0)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<AdminUserItem | null>(null)

  useEffect(() => {
    let ignore = false

    fetchAdminUsers({ role: roleFilter, page, pageSize: ADMIN_PAGE_SIZE })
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
  }, [roleFilter, page, retryTick])

  function handleRoleFilterChange(next: AdminUserRoleFilter) {
    setLoading(true)
    setError(false)
    setPage(1)
    setRoleFilter(next)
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

  function handleExportList() {
    if (!data || data.users.length === 0) {
      toast.error("No users to export.")
      return
    }
    const rows = [
      ["Name", "Email", "Role", "Status", "Join Date"],
      ...data.users.map((u) => [
        u.name,
        u.email,
        u.role,
        u.suspended ? "Suspended" : "Active",
        u.createdAt,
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
    link.download = `hireloop-users-${roleFilter}-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
    toast.success("User list exported")
  }

  async function handleRoleSwitch(user: AdminUserItem) {
    if (busyId) return
    const nextRole = user.role === "recruiter" ? "seeker" : "recruiter"
    setBusyId(user.id)
    try {
      const updated = await updateAdminUserRole(user.id, nextRole)
      if (!updated) {
        toast.error("Could not update user role.")
        return
      }
      toast.success(`Updated ${user.name} to ${nextRole}`)
      setRetryTick((t) => t + 1)
    } finally {
      setBusyId(null)
    }
  }

  async function handleToggleSuspend(user: AdminUserItem) {
    if (busyId) return
    const nextSuspended = !user.suspended
    setBusyId(user.id)
    try {
      const updated = await updateAdminUserStatus(user.id, nextSuspended)
      if (!updated) {
        toast.error("Could not update account status.")
        return
      }
      toast.success(
        nextSuspended ? `Suspended ${user.name}` : `Activated ${user.name}`
      )
      setRetryTick((t) => t + 1)
    } finally {
      setBusyId(null)
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || busyId) return
    setBusyId(deleteTarget.id)
    try {
      const ok = await deleteAdminUser(deleteTarget.id)
      if (!ok) {
        toast.error("Could not delete user.")
        return
      }
      toast.success(`Deleted ${deleteTarget.name}`)
      setDeleteTarget(null)
      setRetryTick((t) => t + 1)
    } finally {
      setBusyId(null)
    }
  }

  const summary = data?.summary
  const users = data?.users ?? []
  const suspendedPct =
    summary && summary.totalUsers > 0
      ? ((summary.suspendedAccounts / summary.totalUsers) * 100).toFixed(1)
      : "0.0"

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            User Management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review, filter, and manage platform access for all users.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="admin-role-filter" className="sr-only">
            Filter by role
          </label>
          <select
            id="admin-role-filter"
            value={roleFilter}
            onChange={(e) =>
              handleRoleFilterChange(e.target.value as AdminUserRoleFilter)
            }
            className="h-10 rounded-lg border border-border bg-card px-3 text-sm font-medium text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="all">All Roles</option>
            <option value="seeker">Seekers</option>
            <option value="recruiter">Recruiters</option>
          </select>

          <Button
            type="button"
            onClick={handleExportList}
            disabled={loading || users.length === 0}
            className="h-10 rounded-lg bg-white px-4 text-sm font-semibold text-black hover:bg-white/90"
          >
            Export List
          </Button>
        </div>
      </header>

      {loading ? (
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
      ) : error || !data || !summary ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-center">
          <p className="text-sm font-medium text-foreground">
            Could not load users right now.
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
            <SummaryCard
              label="Total Active Users"
              value={summary.totalActiveUsers}
              hint={`${summary.totalUsers} total accounts`}
              hintClassName="text-emerald-400"
            />
            <SummaryCard
              label="Recruiter Accounts"
              value={summary.totalRecruiters}
              hint="Verified hiring accounts"
              hintClassName="text-emerald-400"
            />
            <SummaryCard
              label="Suspended Accounts"
              value={summary.suspendedAccounts}
              hint={`${suspendedPct}% of total`}
            />
            <SummaryCard
              label="New Signups (24h)"
              value={summary.newSignups24h}
              hint="Steady activity"
              hintClassName="text-amber-400"
            />
          </div>

          <section className="rounded-xl border border-border bg-card">
            {users.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm text-muted-foreground">
                  No users found for this role filter.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border/70 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                      <th className="px-5 py-3.5">User Name</th>
                      <th className="px-4 py-3.5">Email Address</th>
                      <th className="px-4 py-3.5">Role</th>
                      <th className="px-4 py-3.5">Join Date</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {users.map((user) => {
                      const isSelf = user.id === currentUserId
                      const isAdmin = user.role === "admin"
                      const isBusy = busyId === user.id

                      return (
                        <tr
                          key={user.id}
                          className="transition-colors hover:bg-secondary/25"
                        >
                          <td className="px-5 py-3.5">
                            <div className="flex min-w-0 items-center gap-3">
                              <UserAvatar
                                name={user.name}
                                image={user.image}
                                className="size-8 shrink-0 text-xs"
                              />
                              <span className="truncate font-medium text-foreground">
                                {user.name}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-muted-foreground">
                            {user.email}
                          </td>
                          <td className="px-4 py-3.5">
                            <RoleBadge role={user.role} />
                          </td>
                          <td className="px-4 py-3.5 text-xs text-muted-foreground">
                            {formatJoinDate(user.createdAt)}
                          </td>
                          <td className="px-4 py-3.5">
                            <StatusBadge suspended={user.suspended} />
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            {isSelf || isAdmin ? (
                              <span className="text-xs text-muted-foreground">
                                Protected
                              </span>
                            ) : (
                              <div className="inline-flex items-center justify-end gap-3 text-xs font-medium">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleRoleSwitch(user)}
                                  className="cursor-pointer text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
                                >
                                  {user.role === "recruiter"
                                    ? "Make Seeker"
                                    : "Make Recruiter"}
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleToggleSuspend(user)}
                                  className={
                                    user.suspended
                                      ? "cursor-pointer text-emerald-400 transition-colors hover:text-emerald-300 disabled:opacity-50"
                                      : "cursor-pointer text-red-400 transition-colors hover:text-red-300 disabled:opacity-50"
                                  }
                                >
                                  {user.suspended ? "Activate" : "Suspend"}
                                </button>
                                {user.suspended && (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => setDeleteTarget(user)}
                                    className="cursor-pointer text-muted-foreground transition-colors hover:text-red-400 disabled:opacity-50"
                                  >
                                    Delete
                                  </button>
                                )}
                              </div>
                            )}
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
              disabled={loading || busyId !== null}
            />
          </section>
        </>
      )}

      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !busyId) setDeleteTarget(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete user account?</DialogTitle>
            <DialogDescription>
              {deleteTarget
                ? `This will permanently remove ${deleteTarget.name} (${deleteTarget.email}). This action cannot be undone.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={busyId !== null}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={busyId !== null}
              onClick={handleConfirmDelete}
            >
              {busyId ? "Deleting..." : "Delete User"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
