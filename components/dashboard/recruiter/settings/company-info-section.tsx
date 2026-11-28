"use client"

import { useState } from "react"
import { PencilIcon } from "lucide-react"
import { toast } from "sonner"

import {
  cardClass,
  inputClass,
  isValidOptionalUrl,
  labelClass,
  textareaClass,
} from "@/components/dashboard/seeker/settings/form-styles"
import { AvatarUploader } from "@/components/dashboard/seeker/settings/personal/avatar-uploader"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import {
  COMPANY_INDUSTRIES,
  COMPANY_SIZES,
  saveCompanyProfile,
  type CompanyProfile,
} from "@/lib/profile-api"
import { cn } from "@/lib/utils"

type CompanyInfoSectionProps = {
  initialCompany: CompanyProfile
  onSaved: (next: CompanyProfile) => void
}

export function CompanyInfoSection({
  initialCompany,
  onSaved,
}: CompanyInfoSectionProps) {
  const [name, setName] = useState(initialCompany.name)
  const [logo, setLogo] = useState(initialCompany.logo)
  const [industry, setIndustry] = useState(initialCompany.industry)
  const [size, setSize] = useState(initialCompany.size)
  const [location, setLocation] = useState(initialCompany.location)
  const [website, setWebsite] = useState(initialCompany.website)
  const [description, setDescription] = useState(initialCompany.description)
  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)

  function handleCancel() {
    setName(initialCompany.name)
    setLogo(initialCompany.logo)
    setIndustry(initialCompany.industry)
    setSize(initialCompany.size)
    setLocation(initialCompany.location)
    setWebsite(initialCompany.website)
    setDescription(initialCompany.description)
    setIsEditing(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (saving || !isEditing) return

    const trimmedName = name.trim()
    const trimmedIndustry = industry.trim()
    const trimmedSize = size.trim()
    const trimmedLocation = location.trim()
    const trimmedWebsite = website.trim()

    if (trimmedName.length < 2) {
      toast.error("Company name must be at least 2 characters.")
      return
    }
    if (!trimmedIndustry) {
      toast.error("Please select a company industry.")
      return
    }
    if (!trimmedSize) {
      toast.error("Please select a company size.")
      return
    }
    if (trimmedLocation.length < 2) {
      toast.error("Please enter the company location.")
      return
    }
    if (!isValidOptionalUrl(trimmedWebsite)) {
      toast.error("Please enter a valid http(s) company website URL.")
      return
    }

    setSaving(true)
    try {
      const result = await saveCompanyProfile({
        name: trimmedName,
        logo,
        industry: trimmedIndustry,
        size: trimmedSize,
        location: trimmedLocation,
        website: trimmedWebsite,
        description: description.trim(),
      })

      if (!result.ok || !result.company) {
        toast.error(result.error || "Could not save company information.")
        return
      }

      setName(result.company.name)
      setLogo(result.company.logo)
      setIndustry(result.company.industry)
      setSize(result.company.size)
      setLocation(result.company.location)
      setWebsite(result.company.website)
      setDescription(result.company.description)
      onSaved(result.company)
      setIsEditing(false)
      toast.success("Company information saved")
    } finally {
      setSaving(false)
    }
  }

  const fieldClass = cn(
    inputClass,
    !isEditing &&
      "cursor-default bg-input/30 text-foreground/90 disabled:opacity-80"
  )
  const areaClass = cn(
    textareaClass,
    !isEditing &&
      "cursor-default bg-input/30 text-foreground/90 disabled:opacity-80"
  )

  return (
    <section className={cardClass}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Company Information
          </h2>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            Required details must be completed before posting new job openings.
          </p>
        </div>
        {!isEditing && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsEditing(true)}
            className="h-9 shrink-0 rounded-lg border-border bg-background/60 px-3.5 text-xs font-medium"
          >
            <PencilIcon aria-hidden className="mr-1.5 size-3.5" />
            Edit
          </Button>
        )}
      </div>

      {/* Company Logo */}
      <AvatarUploader
        name={name || "Company"}
        image={logo || null}
        target="company-logo"
        buttonLabel="Upload Company Logo"
        disabled={!isEditing || saving}
        onUploaded={(imageUrl) => {
          setLogo(imageUrl)
          onSaved({
            ...initialCompany,
            logo: imageUrl,
          })
        }}
      />

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="company-name" className={labelClass}>
              Company Name <span className="text-destructive">*</span>
            </label>
            <Input
              id="company-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              readOnly={!isEditing}
              disabled={!isEditing || saving}
              placeholder="Acme Technologies"
              className={fieldClass}
            />
          </div>

          <div>
            <label htmlFor="company-industry" className={labelClass}>
              Industry <span className="text-destructive">*</span>
            </label>
            <select
              id="company-industry"
              required
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              disabled={!isEditing || saving}
              className={fieldClass}
            >
              <option value="">Select industry</option>
              {COMPANY_INDUSTRIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="company-size" className={labelClass}>
              Company Size <span className="text-destructive">*</span>
            </label>
            <select
              id="company-size"
              required
              value={size}
              onChange={(e) => setSize(e.target.value)}
              disabled={!isEditing || saving}
              className={fieldClass}
            >
              <option value="">Select company size</option>
              {COMPANY_SIZES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="company-location" className={labelClass}>
              Company Location <span className="text-destructive">*</span>
            </label>
            <Input
              id="company-location"
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              readOnly={!isEditing}
              disabled={!isEditing || saving}
              placeholder="San Francisco, CA"
              className={fieldClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="company-website" className={labelClass}>
              Company Website
            </label>
            <Input
              id="company-website"
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              readOnly={!isEditing}
              disabled={!isEditing || saving}
              placeholder="https://company.com"
              className={fieldClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="company-description" className={labelClass}>
              About Company
            </label>
            <textarea
              id="company-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              readOnly={!isEditing}
              disabled={!isEditing || saving}
              placeholder="Share your company's mission, culture, and what makes it a great place to work..."
              className={areaClass}
            />
          </div>
        </div>

        {isEditing && (
          <>
            <Separator />

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="submit"
                disabled={saving}
                className="h-10 rounded-lg bg-white px-4 text-sm font-semibold text-black hover:bg-white/90"
              >
                {saving ? "Saving..." : "Save Company Info"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={saving}
                className="h-10 rounded-lg border-border bg-background/60 px-4 text-sm font-medium"
              >
                Cancel
              </Button>
            </div>
          </>
        )}
      </form>
    </section>
  )
}
