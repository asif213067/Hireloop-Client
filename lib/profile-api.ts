import { apiRequest } from "@/lib/api"
import type {
  ProfessionalProfile,
} from "@/components/dashboard/seeker/settings/types"

export type CompanyProfile = {
  name: string
  logo: string
  industry: string
  size: string
  location: string
  website: string
  description: string
}

export const COMPANY_INDUSTRIES = [
  "Technology & Software",
  "Finance & FinTech",
  "Healthcare & Biotech",
  "E-commerce & Retail",
  "Education & EdTech",
  "Media & Entertainment",
  "Consulting & Agency",
  "Manufacturing & Logistics",
  "Other",
] as const

export const COMPANY_SIZES = [
  "1-10 employees",
  "11-50 employees",
  "51-200 employees",
  "201-500 employees",
  "501-1,000 employees",
  "1,000+ employees",
] as const

export function hasCompleteCompanyProfile(
  company?: Partial<CompanyProfile> | null
): boolean {
  if (!company) return false
  return Boolean(
    company.name &&
      company.name.trim().length >= 2 &&
      company.industry &&
      company.industry.trim().length >= 1 &&
      company.size &&
      company.size.trim().length >= 1 &&
      company.location &&
      company.location.trim().length >= 2
  )
}

export type SeekerProfileData = ProfessionalProfile & {
  name: string
  email: string
  image: string | null
  phone: string
  city: string
  country: string
  company?: CompanyProfile
}

export type PersonalProfilePayload = {
  name: string
  phone: string
  city: string
  country: string
}

export async function fetchSeekerProfile(): Promise<SeekerProfileData | null> {
  const res = await apiRequest("/api/account/profile")
  const payload = res.data as { profile?: SeekerProfileData } | null
  if (res.status === 200 && payload?.profile) {
    return payload.profile
  }
  return null
}

export async function savePersonalProfile(
  payload: PersonalProfilePayload
): Promise<{ ok: boolean; personal?: PersonalProfilePayload; error?: string }> {
  const res = await apiRequest("/api/account/profile/personal", {
    method: "PUT",
    body: payload,
  })
  const data = res.data as {
    personal?: PersonalProfilePayload
    error?: string
  } | null

  if (res.status === 200 && data?.personal) {
    return { ok: true, personal: data.personal }
  }
  if (res.status === 429) {
    return {
      ok: false,
      error: "Too many update requests. Please wait a moment and try again.",
    }
  }
  return {
    ok: false,
    error: data?.error || "Could not update personal information.",
  }
}

export async function saveProfessionalProfile(
  payload: ProfessionalProfile
): Promise<{ ok: boolean; professional?: ProfessionalProfile; error?: string }> {
  const res = await apiRequest("/api/account/profile/professional", {
    method: "PUT",
    body: payload,
  })
  const data = res.data as {
    professional?: ProfessionalProfile
    error?: string
  } | null

  if (res.status === 200 && data?.professional) {
    return { ok: true, professional: data.professional }
  }
  if (res.status === 429) {
    return {
      ok: false,
      error: "Too many update requests. Please wait a moment and try again.",
    }
  }
  return {
    ok: false,
    error: data?.error || "Could not save professional details.",
  }
}

export async function saveCompanyProfile(
  payload: CompanyProfile
): Promise<{ ok: boolean; company?: CompanyProfile; error?: string }> {
  const res = await apiRequest("/api/account/profile/company", {
    method: "PUT",
    body: payload,
  })
  const data = res.data as {
    company?: CompanyProfile
    error?: string
  } | null

  if (res.status === 200 && data?.company) {
    return { ok: true, company: data.company }
  }
  if (res.status === 429) {
    return {
      ok: false,
      error: "Too many update requests. Please wait a moment and try again.",
    }
  }
  return {
    ok: false,
    error: data?.error || "Could not save company information.",
  }
}

export async function uploadProfileAvatar(
  file: File,
  target: "avatar" | "company-logo" = "avatar"
): Promise<{ ok: boolean; imageUrl?: string; error?: string }> {
  const formData = new FormData()
  formData.append("image", file)
  if (target === "company-logo") {
    formData.append("target", "company-logo")
  }

  try {
    const res = await fetch("/api/profile/avatar", {
      method: "POST",
      body: formData,
    })

    const data = (await res.json().catch(() => null)) as {
      imageUrl?: string
      error?: string
    } | null

    if (res.ok && data?.imageUrl) {
      return { ok: true, imageUrl: data.imageUrl }
    }

    return {
      ok: false,
      error: data?.error || "Failed to upload profile image.",
    }
  } catch {
    return {
      ok: false,
      error: "Network error while uploading profile image.",
    }
  }
}

export async function removeProfileAvatar(): Promise<{
  ok: boolean
  error?: string
}> {
  try {
    const res = await fetch("/api/profile/avatar", {
      method: "DELETE",
    })

    const data = (await res.json().catch(() => null)) as {
      ok?: boolean
      error?: string
    } | null

    if (res.ok && data?.ok) {
      return { ok: true }
    }

    return {
      ok: false,
      error: data?.error || "Failed to remove profile image.",
    }
  } catch {
    return {
      ok: false,
      error: "Network error while removing profile image.",
    }
  }
}
