"use client"

import { useState } from "react"
import { toast } from "sonner"

import { RolePicker } from "@/components/auth/role-picker"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { apiRequest } from "@/lib/api"
import type { PublicSignupRole } from "@/lib/roles"

type RoleSectionProps = {
  currentRole: "seeker" | "recruiter"
}

const cardClass = "rounded-xl border border-border bg-card p-5 sm:p-6"

// Account type switch; the Express API has the final say
export function RoleSection({ currentRole }: RoleSectionProps) {
  const [role, setRole] = useState<PublicSignupRole>(currentRole)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  async function onConfirmSwitch() {
    if (saving || role === currentRole) return
    setSaving(true)
    const { status } = await apiRequest("/api/account/role", {
      method: "PUT",
      body: { role },
    })
    setSaving(false)

    if (status === 200) {
      setConfirmOpen(false)
      toast.success("Account type updated")
      // Full reload on purpose, so the server reads the new role
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign(`/dashboard/${role}/settings`)
      return
    }
    if (status === 409) {
      setConfirmOpen(false)
      toast.error("Delete your job posts before switching to a seeker account.")
      return
    }
    if (status === 403) {
      setConfirmOpen(false)
      toast.error("Your account type can't be changed.")
      return
    }
    if (status === 429) {
      setConfirmOpen(false)
      toast.error("Too many attempts. Please try again later.")
      return
    }
    toast.error("Could not update your account type. Please try again.")
  }

  return (
    <section className={cardClass}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-foreground">Account type</h2>
        <span className="rounded-full border border-border bg-secondary/70 px-3 py-0.5 text-xs font-medium capitalize text-foreground">
          Current: {currentRole}
        </span>
      </div>

      <div className="mt-4">
        <RolePicker value={role} onChange={setRole} disabled={saving} />
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          Recruiters must delete their job posts before switching to a seeker
          account. Switching to a seeker account hides recruiter settings
          without deleting your saved company information.
        </p>
        <Button
          type="button"
          onClick={() => setConfirmOpen(true)}
          disabled={saving || role === currentRole}
          className="mt-4 h-10 rounded-lg px-4 text-sm font-medium"
        >
          {saving ? "Saving..." : "Save account type"}
        </Button>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="border border-border bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Switch account type?</DialogTitle>
            <DialogDescription>
              {role === "seeker"
                ? "You are switching from Recruiter to Seeker. Recruiter-only settings will be hidden, while your saved company information remains preserved if you switch back later."
                : "You are switching from Seeker to Recruiter. You will gain access to Company Information and job-posting tools."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => setConfirmOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={saving}
              onClick={onConfirmSwitch}
              className="bg-white font-semibold text-black hover:bg-white/90"
            >
              {saving ? "Switching..." : `Switch to ${role}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  )
}
