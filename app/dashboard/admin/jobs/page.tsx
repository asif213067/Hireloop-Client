import type { Metadata } from "next"

import { AdminJobsView } from "@/components/dashboard/admin/admin-jobs-view"
import { requireRole } from "@/lib/session"

export const metadata: Metadata = {
  title: "Manage Jobs",
}

export default async function AdminJobsPage() {
  await requireRole("admin")

  return <AdminJobsView />
}
