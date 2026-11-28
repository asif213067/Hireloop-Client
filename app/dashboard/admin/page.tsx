import type { Metadata } from "next"

import { AdminOverview } from "@/components/dashboard/admin/admin-overview"
import { requireRole } from "@/lib/session"

export const metadata: Metadata = {
  title: "Admin Dashboard",
}

export default async function AdminDashboardPage() {
  await requireRole("admin")

  return <AdminOverview />
}
