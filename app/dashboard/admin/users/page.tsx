import type { Metadata } from "next"

import { AdminUsersView } from "@/components/dashboard/admin/admin-users-view"
import { requireRole } from "@/lib/session"

export const metadata: Metadata = {
  title: "User Management",
}

export default async function AdminUsersPage() {
  const session = await requireRole("admin")

  return <AdminUsersView currentUserId={session.user.id} />
}
