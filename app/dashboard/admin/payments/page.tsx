import type { Metadata } from "next"

import { AdminPaymentsView } from "@/components/dashboard/admin/admin-payments-view"
import { requireRole } from "@/lib/session"

export const metadata: Metadata = {
  title: "Payments & Subscriptions",
}

export default async function AdminPaymentsPage() {
  await requireRole("admin")

  return <AdminPaymentsView />
}
