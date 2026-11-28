import type { Metadata } from "next"

import { AdminSettingsView } from "@/components/dashboard/admin/admin-settings-view"
import { requireRole } from "@/lib/session"

export const metadata: Metadata = {
  title: "Admin Settings",
}

export default async function AdminSettingsPage() {
  const session = await requireRole("admin")
  const createdAt =
    session.user.createdAt instanceof Date
      ? session.user.createdAt.toISOString()
      : typeof session.user.createdAt === "string"
        ? session.user.createdAt
        : null

  return (
    <AdminSettingsView
      id={session.user.id}
      name={session.user.name}
      email={session.user.email}
      image={session.user.image ?? null}
      role={session.user.role || "admin"}
      createdAt={createdAt}
    />
  )
}
