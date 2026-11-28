import type { Metadata } from "next"

import { RecruiterOverview } from "@/components/dashboard/recruiter/recruiter-overview"
import { requireRole } from "@/lib/session"

export const metadata: Metadata = {
  title: "Recruiter dashboard",
  robots: { index: false, follow: false },
}

export default async function RecruiterDashboardPage() {
  const session = await requireRole("recruiter")

  return <RecruiterOverview name={session.user.name} />
}
