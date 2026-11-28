"use client"

import { useState } from "react"
import { ShieldCheckIcon } from "lucide-react"

import {
  cardClass,
  labelClass,
} from "@/components/dashboard/seeker/settings/form-styles"
import { AvatarUploader } from "@/components/dashboard/seeker/settings/personal/avatar-uploader"
import { Input } from "@/components/ui/input"

type AdminSettingsViewProps = {
  id: string
  name: string
  email: string
  image: string | null
  role: string
  createdAt?: string | null
}

const readOnlyInputClass =
  "h-10 w-full rounded-lg border border-border bg-input/30 px-3 text-sm text-foreground/90 disabled:cursor-default disabled:opacity-80"

export function AdminSettingsView({
  id,
  name,
  email,
  image,
  role,
  createdAt,
}: AdminSettingsViewProps) {
  const [avatarUrl, setAvatarUrl] = useState<string | null>(image)

  const memberSince = createdAt
    ? new Date(createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      })
    : "Active"

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Admin Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your profile photo and review your administrator account
          details.
        </p>
      </header>

      <section className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Profile Photo
            </h2>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Upload, change, or remove your administrator profile picture.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/15 px-3 py-1 text-xs font-medium text-primary">
            <ShieldCheckIcon aria-hidden className="size-3.5" />
            Administrator
          </span>
        </div>

        <AvatarUploader
          name={name}
          image={avatarUrl}
          buttonLabel={avatarUrl ? "Change Photo" : "Upload Photo"}
          allowRemove
          onUploaded={(url) => setAvatarUrl(url)}
          onRemoved={() => setAvatarUrl(null)}
        />
      </section>

      <section className={cardClass}>
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Account Information
          </h2>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            Administrator identity and role details are read-only.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="admin-name" className={labelClass}>
              Full Name
            </label>
            <Input
              id="admin-name"
              type="text"
              value={name}
              readOnly
              disabled
              className={readOnlyInputClass}
            />
          </div>

          <div>
            <label htmlFor="admin-email" className={labelClass}>
              Email Address
            </label>
            <Input
              id="admin-email"
              type="email"
              value={email}
              readOnly
              disabled
              className={readOnlyInputClass}
            />
          </div>

          <div>
            <label htmlFor="admin-role" className={labelClass}>
              Account Role
            </label>
            <Input
              id="admin-role"
              type="text"
              value={role.charAt(0).toUpperCase() + role.slice(1)}
              readOnly
              disabled
              className={readOnlyInputClass}
            />
          </div>

          <div>
            <label htmlFor="admin-joined" className={labelClass}>
              Member Since
            </label>
            <Input
              id="admin-joined"
              type="text"
              value={memberSince}
              readOnly
              disabled
              className={readOnlyInputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="admin-id" className={labelClass}>
              Account ID
            </label>
            <Input
              id="admin-id"
              type="text"
              value={id}
              readOnly
              disabled
              className={`${readOnlyInputClass} font-mono text-xs`}
            />
          </div>
        </div>
      </section>
    </div>
  )
}
