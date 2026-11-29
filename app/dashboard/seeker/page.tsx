import type { Metadata } from "next"

import { SeekerOverview } from "@/components/dashboard/seeker/seeker-overview"
import { requireRole } from "@/lib/session"

export const metadata: Metadata = {
  title: "Seeker dashboard",
  robots: { index: false, follow: false },
}

export default async function SeekerDashboardPage() {
  await requireRole("seeker")

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Dashboard Overview
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track your job applications, explore new opportunities, and manage your
          job search from one place.
        </p>
      </header>
      <SeekerOverview />
    </div>
  )
}
