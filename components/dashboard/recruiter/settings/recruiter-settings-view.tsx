"use client"

import { useQuery, useQueryClient } from "@tanstack/react-query"

import { CompanyInfoSection } from "@/components/dashboard/recruiter/settings/company-info-section"
import { PersonalInfoSection } from "@/components/dashboard/seeker/settings/personal/personal-info-section"
import { RoleSection } from "@/components/dashboard/settings/role-section"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import {
  fetchSeekerProfile,
  type CompanyProfile,
  type SeekerProfileData,
} from "@/lib/profile-api"
import { CACHE_TIMES, queryKeys } from "@/lib/query-config"

type RecruiterSettingsViewProps = {
  name: string
  email: string
  image?: string | null
}

const EMPTY_COMPANY: CompanyProfile = {
  name: "",
  logo: "",
  industry: "",
  size: "",
  location: "",
  website: "",
  description: "",
}

export function RecruiterSettingsView({
  name,
  email,
  image,
}: RecruiterSettingsViewProps) {
  const queryClient = useQueryClient()
  const { data: session } = authClient.useSession()
  const userId = session?.user?.id ?? ""

  const { data: profile, isPending, isError, refetch } = useQuery({
    queryKey: queryKeys.profile.me(userId),
    queryFn: async () => {
      const res = await fetchSeekerProfile()
      if (!res) throw new Error("Failed to load profile")
      return res
    },
    enabled: Boolean(userId),
    staleTime: CACHE_TIMES.PROFILE_SETTINGS,
  })

  function updateCachedProfile(
    updater: (prev: SeekerProfileData) => SeekerProfileData
  ) {
    if (!userId) return
    queryClient.setQueryData<SeekerProfileData>(
      queryKeys.profile.me(userId),
      (prev) => (prev ? updater(prev) : prev)
    )
    void queryClient.invalidateQueries({
      queryKey: queryKeys.admin.all,
    })
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your personal details, company profile, and account type.
        </p>
      </header>

      {isPending && !profile ? (
        <div className="space-y-6">
          <div className="h-72 animate-pulse rounded-xl border border-border bg-card/60" />
          <div className="h-80 animate-pulse rounded-xl border border-border bg-card/60" />
        </div>
      ) : isError || !profile ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-center">
          <p className="text-sm font-medium text-foreground">
            Could not load your settings right now.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            className="mt-3"
          >
            Try again
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          <PersonalInfoSection
            name={profile.name || name}
            email={profile.email || email}
            image={profile.image ?? image}
            phone={profile.phone}
            city={profile.city}
            country={profile.country}
            requireEditMode
            onProfileUpdated={(next) =>
              updateCachedProfile((prev) => ({ ...prev, ...next }))
            }
          />

          <CompanyInfoSection
            initialCompany={profile.company ?? EMPTY_COMPANY}
            onSaved={(nextCompany) =>
              updateCachedProfile((prev) => ({ ...prev, company: nextCompany }))
            }
          />

          <RoleSection currentRole="recruiter" />
        </div>
      )}
    </div>
  )
}
