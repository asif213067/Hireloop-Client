"use client"

import { useEffect, useState } from "react"

import { CompanyInfoSection } from "@/components/dashboard/recruiter/settings/company-info-section"
import { PersonalInfoSection } from "@/components/dashboard/seeker/settings/personal/personal-info-section"
import { RoleSection } from "@/components/dashboard/settings/role-section"
import { Button } from "@/components/ui/button"
import {
  fetchSeekerProfile,
  type CompanyProfile,
  type SeekerProfileData,
} from "@/lib/profile-api"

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
  const [profile, setProfile] = useState<SeekerProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [retryTick, setRetryTick] = useState(0)

  useEffect(() => {
    let ignore = false

    fetchSeekerProfile()
      .then((res) => {
        if (!ignore) {
          setProfile(res)
          setError(res === null)
          setLoading(false)
        }
      })
      .catch(() => {
        if (!ignore) {
          setError(true)
          setLoading(false)
        }
      })

    return () => {
      ignore = true
    }
  }, [retryTick])

  function handleRetry() {
    setLoading(true)
    setError(false)
    setRetryTick((t) => t + 1)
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

      {loading ? (
        <div className="space-y-6">
          <div className="h-72 animate-pulse rounded-xl border border-border bg-card/60" />
          <div className="h-80 animate-pulse rounded-xl border border-border bg-card/60" />
        </div>
      ) : error || !profile ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-center">
          <p className="text-sm font-medium text-foreground">
            Could not load your settings right now.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRetry}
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
              setProfile((prev) => (prev ? { ...prev, ...next } : prev))
            }
          />

          <CompanyInfoSection
            initialCompany={profile.company ?? EMPTY_COMPANY}
            onSaved={(nextCompany) =>
              setProfile((prev) =>
                prev ? { ...prev, company: nextCompany } : prev
              )
            }
          />

          <RoleSection currentRole="recruiter" />
        </div>
      )}
    </div>
  )
}
