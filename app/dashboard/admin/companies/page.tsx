import type { Metadata } from "next"

import { AdminCompaniesView } from "@/components/dashboard/admin/admin-companies-view"
import { requireRole } from "@/lib/session"

export const metadata: Metadata = {
  title: "Manage Companies",
}

export default async function AdminCompaniesPage() {
  await requireRole("admin")

  return <AdminCompaniesView />
}
