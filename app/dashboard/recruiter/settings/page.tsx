import type { Metadata } from "next"

import { RecruiterSettingsView } from "@/components/dashboard/recruiter/settings/recruiter-settings-view"
import { requireRole } from "@/lib/session"

export const metadata: Metadata = {
  title: "Settings",
  robots: { index: false, follow: false },
}

// Recruiter settings; other roles are redirected by requireRole
export default async function Page() {
  const session = await requireRole("recruiter")

  return (
    <RecruiterSettingsView
      name={session.user.name}
      email={session.user.email}
      image={session.user.image}
    />
  )
}
